from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlmodel import Session, delete, select

from backend.database import create_db_and_tables, engine, get_session
from backend.models import (
    AnalyticsKpiResponse,
    DashboardResponse,
    InventoryAuditRequest,
    InventoryAuditResponse,
    Item,
    ItemCreate,
    ItemRead,
    ItemUpdate,
    ProcurementResponse,
    StockTransaction,
    SupplierSummary,
    TransactionCreate,
    TransactionRead,
    ZoneSummary,
)
from backend.seed_data import seed_demo_data
from backend.services import (
    accept_procurement_order,
    apply_inventory_audit,
    build_dashboard_data,
    compute_stock_status,
    get_analytics_kpi,
    get_procurement_plan,
    get_suppliers_summary,
    get_zones_summary,
    item_to_read,
    recalculate_abc_classification,
    record_transaction,
    transaction_to_read,
)

PROJECT_ROOT = Path(__file__).resolve().parent.parent
FRONTEND_DIST_DIR = PROJECT_ROOT / "frontend" / "dist"


@asynccontextmanager
async def lifespan(_: FastAPI):
    create_db_and_tables()
    with Session(engine) as session:
        existing_item = session.exec(select(Item).limit(1)).first()
        if not existing_item:
            seed_demo_data(session, reset_existing=False)
    yield


app = FastAPI(
    title="OmborERP (Mini-WMS) API",
    description="Ombor boshqaruvi, ABC-XYZ tahlil, Reorder Point nazorati va avtomatik xarid rejasi platformasi",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "OmborERP"}


@app.get("/api/dashboard", response_model=DashboardResponse)
def get_dashboard(session: Session = Depends(get_session)) -> DashboardResponse:
    return build_dashboard_data(session)


@app.get("/api/items", response_model=list[ItemRead])
def list_items(
    search: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    abc_class: Optional[str] = Query(default=None),
    status: Optional[str] = Query(default=None),
    session: Session = Depends(get_session),
) -> list[ItemRead]:
    items = list(session.exec(select(Item).order_by(Item.sku.asc())).all())
    results: list[ItemRead] = []

    search_lower = search.strip().lower() if search else None

    for item in items:
        if search_lower:
            haystack = (
                f"{item.sku} {item.name} {item.supplier_name} "
                f"{item.zone_code} {item.bin_location}"
            ).lower()
            if search_lower not in haystack:
                continue
        if category and category != "ALL" and item.category != category:
            continue
        if abc_class and abc_class != "ALL" and item.abc_class != abc_class:
            continue
        item_status = compute_stock_status(item.current_stock, item.min_stock)
        if status and status != "ALL" and item_status != status:
            continue
        results.append(item_to_read(item))

    return results


@app.post("/api/items", response_model=ItemRead, status_code=201)
def create_item(
    payload: ItemCreate,
    session: Session = Depends(get_session),
) -> ItemRead:
    sku_clean = payload.sku.strip().upper()
    duplicate = session.exec(select(Item).where(Item.sku == sku_clean)).first()
    if duplicate:
        raise HTTPException(
            status_code=400,
            detail=f"'{sku_clean}' artikul kodi bazada allaqachon mavjud!",
        )

    daily_avg = (
        payload.daily_usage_avg
        if payload.daily_usage_avg > 0
        else round(payload.annual_usage_qty / 300, 2)
    )

    item = Item(
        sku=sku_clean,
        name=payload.name.strip(),
        category=payload.category.strip(),
        unit=payload.unit.strip(),
        current_stock=payload.current_stock,
        min_stock=payload.min_stock,
        safety_stock=payload.safety_stock,
        unit_price=payload.unit_price,
        annual_usage_qty=payload.annual_usage_qty,
        xyz_class=payload.xyz_class,
        daily_usage_avg=daily_avg,
        zone_code=payload.zone_code.strip(),
        bin_location=payload.bin_location.strip().upper(),
        supplier_name=payload.supplier_name.strip(),
        lead_time_days=payload.lead_time_days,
        updated_at=datetime.now(timezone.utc),
    )
    session.add(item)
    session.commit()
    session.refresh(item)

    recalculate_abc_classification(session)
    session.refresh(item)
    return item_to_read(item)


@app.put("/api/items/{item_id}", response_model=ItemRead)
def update_item(
    item_id: int,
    payload: ItemUpdate,
    session: Session = Depends(get_session),
) -> ItemRead:
    item = session.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Material topilmadi.")

    update_data = payload.model_dump(exclude_unset=True)
    if "sku" in update_data and update_data["sku"] is not None:
        new_sku = update_data["sku"].strip().upper()
        existing = session.exec(
            select(Item).where(Item.sku == new_sku, Item.id != item_id)
        ).first()
        if existing:
            raise HTTPException(
                status_code=400,
                detail=f"'{new_sku}' artikul kodi boshqa materialga biriktirilgan!",
            )
        update_data["sku"] = new_sku

    if "bin_location" in update_data and update_data["bin_location"] is not None:
        update_data["bin_location"] = update_data["bin_location"].strip().upper()

    for field_name, value in update_data.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(item, field_name, value)

    item.updated_at = datetime.now(timezone.utc)
    session.add(item)
    session.commit()

    recalculate_abc_classification(session)
    session.refresh(item)
    return item_to_read(item)


@app.delete("/api/items/{item_id}")
def delete_item(
    item_id: int,
    session: Session = Depends(get_session),
) -> dict[str, str]:
    item = session.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Material topilmadi.")

    session.exec(delete(StockTransaction).where(StockTransaction.item_id == item_id))
    session.delete(item)
    session.commit()

    recalculate_abc_classification(session)
    return {"message": f"'{item.name}' muvaffaqiyatli o‘chirildi."}


@app.get("/api/transactions", response_model=list[TransactionRead])
def list_transactions(
    type: Optional[str] = Query(default=None),
    item_id: Optional[int] = Query(default=None),
    session: Session = Depends(get_session),
) -> list[TransactionRead]:
    stmt = select(StockTransaction).order_by(
        StockTransaction.created_at.desc(),
        StockTransaction.id.desc(),
    )
    if type and type != "ALL":
        stmt = stmt.where(StockTransaction.type == type)
    if item_id is not None:
        stmt = stmt.where(StockTransaction.item_id == item_id)

    txs = list(session.exec(stmt).all())
    items = list(session.exec(select(Item)).all())
    item_map = {item.id: item for item in items}

    return [transaction_to_read(tx, item_map.get(tx.item_id)) for tx in txs]


@app.post("/api/transactions", response_model=TransactionRead, status_code=201)
def create_transaction(
    payload: TransactionCreate,
    session: Session = Depends(get_session),
) -> TransactionRead:
    return record_transaction(session, payload)


@app.get("/api/procurement", response_model=ProcurementResponse)
def get_procurement(
    session: Session = Depends(get_session),
) -> ProcurementResponse:
    return get_procurement_plan(session)


@app.post("/api/procurement/order/{item_id}", response_model=TransactionRead)
def order_procurement_item(
    item_id: int,
    session: Session = Depends(get_session),
) -> TransactionRead:
    return accept_procurement_order(session, item_id)


@app.get("/api/zones", response_model=list[ZoneSummary])
def get_zones(session: Session = Depends(get_session)) -> list[ZoneSummary]:
    return get_zones_summary(session)


@app.post("/api/inventory-audit", response_model=InventoryAuditResponse)
def submit_inventory_audit(
    payload: InventoryAuditRequest,
    session: Session = Depends(get_session),
) -> InventoryAuditResponse:
    return apply_inventory_audit(session, payload)


@app.get("/api/suppliers", response_model=list[SupplierSummary])
def get_suppliers(session: Session = Depends(get_session)) -> list[SupplierSummary]:
    return get_suppliers_summary(session)


@app.get("/api/analytics/kpi", response_model=AnalyticsKpiResponse)
def get_analytics(session: Session = Depends(get_session)) -> AnalyticsKpiResponse:
    return get_analytics_kpi(session)


@app.post("/api/demo/reset")
def reset_demo_data(session: Session = Depends(get_session)) -> dict[str, str]:
    seed_demo_data(session, reset_existing=True)
    return {"message": "Demo ma’lumotlar muvaffaqiyatli tiklandi."}


# --- Frontend SPA StaticFiles xizmati ---
if FRONTEND_DIST_DIR.exists():
    assets_dir = FRONTEND_DIST_DIR / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")


@app.get("/{full_path:path}", include_in_schema=False)
def serve_spa(full_path: str):
    if full_path.startswith("api/") or full_path == "api":
        raise HTTPException(status_code=404, detail="API endpoint topilmadi.")

    if not FRONTEND_DIST_DIR.exists():
        raise HTTPException(
            status_code=503,
            detail="Frontend build topilmadi. Avval 'cd frontend && npm run build' bajaring.",
        )

    requested_file = (FRONTEND_DIST_DIR / full_path).resolve()
    if (
        full_path
        and requested_file.is_file()
        and FRONTEND_DIST_DIR.resolve() in requested_file.parents
    ):
        return FileResponse(requested_file)

    index_file = FRONTEND_DIST_DIR / "index.html"
    if index_file.exists():
        return FileResponse(index_file)

    raise HTTPException(status_code=404, detail="index.html topilmadi.")
