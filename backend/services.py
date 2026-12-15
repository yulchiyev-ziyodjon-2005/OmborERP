from collections import defaultdict
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import HTTPException
from sqlmodel import Session, select

from backend.models import (
    AbcDistributionEntry,
    AbcXyzCell,
    AnalyticsKpiResponse,
    DashboardResponse,
    InventoryAuditRequest,
    InventoryAuditResponse,
    Item,
    ItemRead,
    ProcurementItem,
    ProcurementResponse,
    SlowMovingItem,
    StockMovementDay,
    StockTransaction,
    SupplierSummary,
    TransactionCreate,
    TransactionRead,
    ZoneSummary,
)

ZONE_CAPACITIES: dict[str, int] = {
    "A-01 (Xomashyo)": 8,
    "B-02 (Furnitura)": 8,
    "C-01 (Qadoqlash)": 6,
    "D-01 (Tayyor mahsulot)": 6,
}


def _as_utc(dt: datetime) -> datetime:
    return dt if dt.tzinfo is not None else dt.replace(tzinfo=timezone.utc)


def compute_stock_status(current_stock: float, min_stock: float) -> str:
    """Reorder Point asosida materialning zaxira holatini aniqlaydi."""
    if current_stock <= min_stock:
        return "CRITICAL"
    if current_stock <= min_stock * 1.25:
        return "LOW"
    return "NORMAL"


def item_to_read(item: Item) -> ItemRead:
    """Item modelini hisoblangan maydonlar bilan ItemRead sxemasiga o'giradi."""
    return ItemRead(
        id=item.id or 0,
        sku=item.sku,
        name=item.name,
        category=item.category,
        unit=item.unit,
        current_stock=item.current_stock,
        min_stock=item.min_stock,
        safety_stock=item.safety_stock,
        unit_price=item.unit_price,
        annual_usage_qty=item.annual_usage_qty,
        abc_class=item.abc_class,
        xyz_class=item.xyz_class if item.xyz_class in ("X", "Y", "Z") else "X",
        daily_usage_avg=item.daily_usage_avg,
        zone_code=item.zone_code,
        bin_location=item.bin_location,
        supplier_name=item.supplier_name,
        lead_time_days=item.lead_time_days,
        updated_at=item.updated_at,
        stock_status=compute_stock_status(item.current_stock, item.min_stock),
        total_value=round(item.current_stock * item.unit_price, 2),
        annual_consumption_value=round(item.annual_usage_qty * item.unit_price, 2),
    )


def transaction_to_read(tx: StockTransaction, item: Optional[Item]) -> TransactionRead:
    """StockTransaction modelini bog'langan material ma'lumotlari bilan DTO ga o'giradi."""
    return TransactionRead(
        id=tx.id or 0,
        item_id=tx.item_id,
        item_sku=item.sku if item else f"SKU-{tx.item_id}",
        item_name=item.name if item else "O‘chirilgan material",
        item_unit=item.unit if item else "dona",
        type=tx.type,
        quantity=tx.quantity,
        unit_price=tx.unit_price,
        total_amount=round(tx.quantity * tx.unit_price, 2),
        reference_doc=tx.reference_doc,
        batch_code=tx.batch_code,
        note=tx.note,
        created_at=tx.created_at,
    )


def recalculate_abc_classification(session: Session) -> None:
    """Pareto 80/15/5 qoidasiga ko'ra barcha materiallar uchun ABC toifasini qayta hisoblaydi."""
    items = list(session.exec(select(Item)).all())
    if not items:
        return

    scored = [(item, item.annual_usage_qty * item.unit_price) for item in items]
    scored.sort(key=lambda pair: pair[1], reverse=True)

    total_consumption_value = sum(val for _, val in scored)
    if total_consumption_value <= 0:
        for item, _ in scored:
            item.abc_class = "C"
            session.add(item)
        session.commit()
        return

    cumulative_value = 0.0
    for item, annual_val in scored:
        prev_share = cumulative_value / total_consumption_value
        cumulative_value += annual_val
        if annual_val <= 0:
            item.abc_class = "C"
        elif prev_share < 0.80:
            item.abc_class = "A"
        elif prev_share < 0.95:
            item.abc_class = "B"
        else:
            item.abc_class = "C"
        session.add(item)

    session.commit()


def _generate_reference_doc(session: Session, tx_type: str) -> str:
    prefix_map = {"IN": "KIR", "OUT": "CHQ", "ADJUST": "INV"}
    prefix = prefix_map.get(tx_type, "OPR")
    year = datetime.now(timezone.utc).year
    count = len(session.exec(select(StockTransaction)).all()) + 1
    return f"{prefix}-{year}-{count:03d}"


def _generate_batch_code(session: Session, tx_type: str) -> str:
    now = datetime.now(timezone.utc)
    count = len(session.exec(select(StockTransaction)).all()) + 1
    suffix = "A" if tx_type == "IN" else ("B" if tx_type == "OUT" else "V")
    return f"LOT-{now.strftime('%Y-%m')}-{count:02d}{suffix}"


def record_transaction(session: Session, payload: TransactionCreate) -> TransactionRead:
    """Kirim, chiqim yoki inventarizatsiya tranzaksiyasini yaxlitlik nazorati bilan saqlaydi."""
    item = session.get(Item, payload.item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Material topilmadi.")

    if payload.type in ("IN", "OUT") and payload.quantity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Kirim va chiqim miqdori 0 dan katta bo‘lishi kerak.",
        )

    if payload.type == "IN":
        item.current_stock = round(item.current_stock + payload.quantity, 4)
    elif payload.type == "OUT":
        if item.current_stock < payload.quantity:
            raise HTTPException(
                status_code=400,
                detail="Xatolik: Omborda yetarli zaxira mavjud emas!",
            )
        item.current_stock = round(item.current_stock - payload.quantity, 4)
    elif payload.type == "ADJUST":
        item.current_stock = round(payload.quantity, 4)

    now = datetime.now(timezone.utc)
    item.updated_at = now
    tx_unit_price = payload.unit_price if payload.unit_price is not None else item.unit_price
    ref_doc = payload.reference_doc.strip() or _generate_reference_doc(session, payload.type)
    batch_code = payload.batch_code.strip() or _generate_batch_code(session, payload.type)

    tx = StockTransaction(
        item_id=item.id or payload.item_id,
        type=payload.type,
        quantity=payload.quantity,
        unit_price=tx_unit_price,
        reference_doc=ref_doc,
        batch_code=batch_code,
        note=payload.note.strip(),
        created_at=now,
    )

    session.add(item)
    session.add(tx)
    session.commit()
    session.refresh(item)
    session.refresh(tx)

    return transaction_to_read(tx, item)


def get_procurement_plan(session: Session) -> ProcurementResponse:
    """Minimal zaxira chegarasiga tushgan materiallar uchun avtomatik xarid rejasini tuzadi."""
    items = list(session.exec(select(Item)).all())
    plan_items: list[ProcurementItem] = []

    for item in items:
        if item.current_stock <= item.min_stock * 1.25:
            status = compute_stock_status(item.current_stock, item.min_stock)
            recommended_qty = round(
                max((item.min_stock * 2) - item.current_stock, item.safety_stock),
                1,
            )
            estimated_cost = round(recommended_qty * item.unit_price, 2)
            plan_items.append(
                ProcurementItem(
                    item_id=item.id or 0,
                    sku=item.sku,
                    name=item.name,
                    category=item.category,
                    unit=item.unit,
                    abc_class=item.abc_class,
                    stock_status=status,
                    current_stock=item.current_stock,
                    min_stock=item.min_stock,
                    safety_stock=item.safety_stock,
                    recommended_qty=recommended_qty,
                    unit_price=item.unit_price,
                    estimated_cost=estimated_cost,
                    supplier_name=item.supplier_name,
                    lead_time_days=item.lead_time_days,
                )
            )

    status_rank = {"CRITICAL": 0, "LOW": 1}
    abc_rank = {"A": 0, "B": 1, "C": 2}
    plan_items.sort(
        key=lambda p: (
            status_rank.get(p.stock_status, 2),
            abc_rank.get(p.abc_class, 3),
            -p.estimated_cost,
        )
    )

    critical_count = sum(1 for p in plan_items if p.stock_status == "CRITICAL")
    low_count = sum(1 for p in plan_items if p.stock_status == "LOW")
    total_estimated_cost = round(sum(p.estimated_cost for p in plan_items), 2)

    return ProcurementResponse(
        items=plan_items,
        total_items=len(plan_items),
        critical_count=critical_count,
        low_count=low_count,
        total_estimated_cost=total_estimated_cost,
    )


def accept_procurement_order(session: Session, item_id: int) -> TransactionRead:
    """Tanlangan material uchun tavsiya etilgan miqdorni bir klikda kirim sifatida qabul qiladi."""
    item = session.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Material topilmadi.")

    recommended_qty = round(
        max((item.min_stock * 2) - item.current_stock, item.safety_stock),
        1,
    )
    if recommended_qty <= 0:
        raise HTTPException(
            status_code=400,
            detail="Ushbu material uchun buyurtma miqdori 0 dan katta emas.",
        )

    now = datetime.now(timezone.utc)
    ref_doc = f"XAR-{now.strftime('%Y%m%d')}-{item.id:03d}"
    batch_code = f"LOT-{now.strftime('%Y-%m')}-X{item.id:02d}"
    note = f"Xarid rejasi bo‘yicha qabul qilindi ({item.supplier_name})"

    return record_transaction(
        session,
        TransactionCreate(
            item_id=item.id or item_id,
            type="IN",
            quantity=recommended_qty,
            unit_price=item.unit_price,
            reference_doc=ref_doc,
            batch_code=batch_code,
            note=note,
        ),
    )


def build_dashboard_data(session: Session) -> DashboardResponse:
    """Dashboard uchun barcha KPI, ABC taqsimoti va 10 kunlik dinamika ma'lumotlarini yig'adi."""
    items = list(session.exec(select(Item)).all())
    item_map = {item.id: item for item in items}

    item_reads = [item_to_read(item) for item in items]
    total_stock_value = round(sum(i.total_value for i in item_reads), 2)
    critical_items = [i for i in item_reads if i.stock_status == "CRITICAL"]
    low_items = [i for i in item_reads if i.stock_status == "LOW"]
    normal_items = [i for i in item_reads if i.stock_status == "NORMAL"]

    critical_items.sort(
        key=lambda x: (x.current_stock / x.min_stock if x.min_stock > 0 else 0.0)
    )

    abc_labels = {
        "A": "A toifa (Yuqori qiymat — 80%)",
        "B": "B toifa (O‘rtacha qiymat — 15%)",
        "C": "C toifa (Ommaviy — 5%)",
    }
    total_annual = sum(i.annual_consumption_value for i in item_reads)
    abc_distribution: list[AbcDistributionEntry] = []
    for cls in ("A", "B", "C"):
        cls_items = [i for i in item_reads if i.abc_class == cls]
        cls_stock_val = round(sum(i.total_value for i in cls_items), 2)
        cls_annual_val = round(sum(i.annual_consumption_value for i in cls_items), 2)
        share = round((cls_annual_val / total_annual * 100) if total_annual > 0 else 0.0, 1)
        abc_distribution.append(
            AbcDistributionEntry(
                abc_class=cls,
                label=abc_labels[cls],
                count=len(cls_items),
                stock_value=cls_stock_val,
                annual_value=cls_annual_val,
                share_percent=share,
            )
        )

    now = datetime.now(timezone.utc)
    thirty_days_ago = now - timedelta(days=30)
    all_txs = list(
        session.exec(
            select(StockTransaction).order_by(
                StockTransaction.created_at.desc(),
                StockTransaction.id.desc(),
            )
        ).all()
    )

    monthly_turnover_value = round(
        sum(
            tx.quantity * tx.unit_price
            for tx in all_txs
            if _as_utc(tx.created_at) >= thirty_days_ago and tx.type in ("IN", "OUT")
        ),
        2,
    )

    today_date = now.date()
    day_buckets: dict[str, StockMovementDay] = {}
    for offset in range(9, -1, -1):
        day = today_date - timedelta(days=offset)
        day_key = day.isoformat()
        day_buckets[day_key] = StockMovementDay(
            date=day_key,
            label=day.strftime("%d.%m"),
            in_qty=0.0,
            out_qty=0.0,
            in_value=0.0,
            out_value=0.0,
        )

    for tx in all_txs:
        tx_day = _as_utc(tx.created_at).date().isoformat()
        if tx_day in day_buckets:
            bucket = day_buckets[tx_day]
            amount = round(tx.quantity * tx.unit_price, 2)
            if tx.type == "IN":
                bucket.in_qty = round(bucket.in_qty + tx.quantity, 2)
                bucket.in_value = round(bucket.in_value + amount, 2)
            elif tx.type == "OUT":
                bucket.out_qty = round(bucket.out_qty + tx.quantity, 2)
                bucket.out_value = round(bucket.out_value + amount, 2)

    recent_transactions = [
        transaction_to_read(tx, item_map.get(tx.item_id)) for tx in all_txs[:5]
    ]

    return DashboardResponse(
        total_stock_value=total_stock_value,
        total_skus=len(item_reads),
        critical_count=len(critical_items),
        low_count=len(low_items),
        normal_count=len(normal_items),
        monthly_turnover_value=monthly_turnover_value,
        abc_distribution=abc_distribution,
        stock_movements=list(day_buckets.values()),
        critical_items=critical_items,
        recent_transactions=recent_transactions,
    )


# --- Yangi ERP funksiyalari ---


def get_zones_summary(session: Session) -> list[ZoneSummary]:
    """Ombor zonalari kesimida materiallar soni, qiymati va bandlik statistikasi."""
    items = list(session.exec(select(Item).order_by(Item.bin_location.asc())).all())
    grouped: dict[str, list[ItemRead]] = defaultdict(list)
    for item in items:
        grouped[item.zone_code].append(item_to_read(item))

    summaries: list[ZoneSummary] = []
    for zone_code in sorted(grouped.keys()):
        zone_items = grouped[zone_code]
        capacity = ZONE_CAPACITIES.get(zone_code, max(len(zone_items) + 2, 8))
        occupancy = min(round((len(zone_items) / capacity) * 100, 1), 100.0)
        total_val = round(sum(i.total_value for i in zone_items), 2)
        critical_cnt = sum(1 for i in zone_items if i.stock_status == "CRITICAL")
        summaries.append(
            ZoneSummary(
                zone_code=zone_code,
                item_count=len(zone_items),
                capacity_slots=capacity,
                occupancy_percent=occupancy,
                total_value=total_val,
                critical_count=critical_cnt,
                items=zone_items,
            )
        )

    return summaries


def apply_inventory_audit(
    session: Session, payload: InventoryAuditRequest
) -> InventoryAuditResponse:
    """Inventarizatsiya sanoq natijalarini tekshirib, farq bo'lsa ADJUST tranzaksiyasini yozadi."""
    if not payload.entries:
        raise HTTPException(
            status_code=400, detail="Inventarizatsiya ro‘yxati bo‘sh bo‘lmasligi kerak."
        )

    now = datetime.now(timezone.utc)
    base_ref = (
        payload.reference_doc.strip()
        if payload.reference_doc and payload.reference_doc.strip()
        else f"INV-{now.strftime('%Y%m%d-%H%M')}"
    )

    adjusted_txs: list[TransactionRead] = []
    unchanged_count = 0

    for entry in payload.entries:
        item = session.get(Item, entry.item_id)
        if not item:
            raise HTTPException(
                status_code=404,
                detail=f"Material topilmadi (ID: {entry.item_id}).",
            )

        diff = round(entry.actual_stock - item.current_stock, 4)
        if abs(diff) < 1e-6:
            unchanged_count += 1
            continue

        note_text = (
            entry.note.strip()
            if entry.note and entry.note.strip()
            else f"Inventarizatsiya farqi: {item.current_stock:g} → {entry.actual_stock:g} ({diff:+g} {item.unit})"
        )

        tx_read = record_transaction(
            session,
            TransactionCreate(
                item_id=item.id or entry.item_id,
                type="ADJUST",
                quantity=entry.actual_stock,
                unit_price=item.unit_price,
                reference_doc=base_ref,
                batch_code=f"INV-{now.strftime('%Y%m')}-{item.id:02d}",
                note=note_text,
            ),
        )
        adjusted_txs.append(tx_read)

    return InventoryAuditResponse(
        adjusted_count=len(adjusted_txs),
        unchanged_count=unchanged_count,
        transactions=adjusted_txs,
    )


def get_suppliers_summary(session: Session) -> list[SupplierSummary]:
    """Yetkazib beruvchilar bo'yicha guruhlangan ta'minot statistikasi."""
    items = list(session.exec(select(Item).order_by(Item.sku.asc())).all())
    grouped: dict[str, list[ItemRead]] = defaultdict(list)

    for item in items:
        key = item.supplier_name.strip() or "Noma’lum yetkazib beruvchi"
        grouped[key].append(item_to_read(item))

    results: list[SupplierSummary] = []
    for supplier_name, s_items in grouped.items():
        avg_lead = round(
            sum(i.lead_time_days for i in s_items) / len(s_items), 1
        )
        critical_cnt = sum(1 for i in s_items if i.stock_status == "CRITICAL")
        low_cnt = sum(1 for i in s_items if i.stock_status == "LOW")
        total_val = round(sum(i.total_value for i in s_items), 2)
        results.append(
            SupplierSummary(
                supplier_name=supplier_name,
                sku_count=len(s_items),
                avg_lead_time_days=avg_lead,
                critical_count=critical_cnt,
                low_count=low_cnt,
                total_stock_value=total_val,
                items=s_items,
            )
        )

    results.sort(
        key=lambda s: (-s.critical_count, -s.total_stock_value, s.supplier_name)
    )
    return results


def get_analytics_kpi(session: Session) -> AnalyticsKpiResponse:
    """ABC-XYZ 3x3 matritsa, Inventory Turnover va sekin aylanuvchi zaxiralar tahlili."""
    items = list(session.exec(select(Item).order_by(Item.sku.asc())).all())
    item_reads = [item_to_read(item) for item in items]

    total_stock_value = round(sum(i.total_value for i in item_reads), 2)
    annual_consumption_value = round(
        sum(i.annual_consumption_value for i in item_reads), 2
    )

    inventory_turnover = (
        round(annual_consumption_value / total_stock_value, 2)
        if total_stock_value > 0
        else 0.0
    )
    avg_storage_days = (
        round(365 / inventory_turnover, 1) if inventory_turnover > 0 else 0.0
    )

    # 9 katakli ABC-XYZ matritsa
    cell_map: dict[str, list[ItemRead]] = defaultdict(list)
    for i in item_reads:
        cell_map[f"{i.abc_class}{i.xyz_class}"].append(i)

    matrix: list[AbcXyzCell] = []
    for abc in ("A", "B", "C"):
        for xyz in ("X", "Y", "Z"):
            code = f"{abc}{xyz}"
            cell_items = cell_map.get(code, [])
            matrix.append(
                AbcXyzCell(
                    code=code,
                    abc_class=abc,
                    xyz_class=xyz,
                    count=len(cell_items),
                    total_value=round(sum(x.total_value for x in cell_items), 2),
                    annual_value=round(
                        sum(x.annual_consumption_value for x in cell_items), 2
                    ),
                    items=cell_items,
                )
            )

    # Oxirgi chiqim harakati bo'yicha harakatsiz/sekin aylanuvchi materiallar
    all_txs = list(
        session.exec(
            select(StockTransaction).order_by(StockTransaction.created_at.desc())
        ).all()
    )
    last_out_map: dict[int, datetime] = {}
    last_any_map: dict[int, datetime] = {}
    for tx in all_txs:
        tx_dt = _as_utc(tx.created_at)
        if tx.item_id not in last_any_map:
            last_any_map[tx.item_id] = tx_dt
        if tx.type == "OUT" and tx.item_id not in last_out_map:
            last_out_map[tx.item_id] = tx_dt

    now = datetime.now(timezone.utc)
    slow_moving_items: list[SlowMovingItem] = []
    for i in item_reads:
        ref_dt = last_out_map.get(i.id) or last_any_map.get(i.id)
        if ref_dt is not None:
            days_idle = max((now.date() - ref_dt.date()).days, 0)
        else:
            days_idle = max((now.date() - _as_utc(i.updated_at).date()).days, 10)

        # Kamida 3 kun chiqim bo'lmagan yoki Z toifadagi zaxiralar
        if days_idle >= 3 or i.xyz_class == "Z":
            slow_moving_items.append(
                SlowMovingItem(
                    item_id=i.id,
                    sku=i.sku,
                    name=i.name,
                    category=i.category,
                    abc_class=i.abc_class,
                    xyz_class=i.xyz_class,
                    current_stock=i.current_stock,
                    unit=i.unit,
                    total_value=i.total_value,
                    days_without_out=days_idle,
                    last_movement_at=ref_dt,
                )
            )

    slow_moving_items.sort(
        key=lambda s: (-s.days_without_out, -s.total_value)
    )

    return AnalyticsKpiResponse(
        inventory_turnover=inventory_turnover,
        avg_storage_days=avg_storage_days,
        total_stock_value=total_stock_value,
        annual_consumption_value=annual_consumption_value,
        matrix=matrix,
        slow_moving_items=slow_moving_items,
    )
