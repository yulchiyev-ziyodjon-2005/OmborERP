from datetime import datetime, timezone
from typing import Literal, Optional

from pydantic import BaseModel, Field as PydanticField
from sqlmodel import Field, SQLModel


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Item(SQLModel, table=True):
    """Ombor materiallari va mahsulotlari jadvali."""

    id: Optional[int] = Field(default=None, primary_key=True)
    sku: str = Field(unique=True, index=True, max_length=64)
    name: str = Field(max_length=200)
    category: str = Field(max_length=100, index=True)
    unit: str = Field(max_length=32)
    current_stock: float = Field(default=0.0, ge=0)
    min_stock: float = Field(default=0.0, ge=0)
    safety_stock: float = Field(default=0.0, ge=0)
    unit_price: float = Field(default=0.0, ge=0)
    annual_usage_qty: float = Field(default=0.0, ge=0)
    abc_class: str = Field(default="C", max_length=1, index=True)
    xyz_class: str = Field(default="X", max_length=1, index=True)
    daily_usage_avg: float = Field(default=0.0, ge=0)
    zone_code: str = Field(default="A-01 (Xomashyo)", max_length=100, index=True)
    bin_location: str = Field(default="R1-S01", max_length=64)
    supplier_name: str = Field(default="", max_length=200)
    lead_time_days: int = Field(default=3, ge=1)
    updated_at: datetime = Field(default_factory=utc_now)


class StockTransaction(SQLModel, table=True):
    """Kirim-chiqim va inventarizatsiya jurnali."""

    id: Optional[int] = Field(default=None, primary_key=True)
    item_id: int = Field(foreign_key="item.id", index=True)
    type: str = Field(max_length=16, index=True)  # IN, OUT, ADJUST
    quantity: float = Field(ge=0)
    unit_price: float = Field(default=0.0, ge=0)
    reference_doc: str = Field(default="", max_length=100)
    batch_code: str = Field(default="", max_length=64)
    note: str = Field(default="", max_length=500)
    created_at: datetime = Field(default_factory=utc_now, index=True)


# --- Pydantic Schemas ---


class ItemBase(BaseModel):
    sku: str = PydanticField(..., min_length=1, max_length=64)
    name: str = PydanticField(..., min_length=1, max_length=200)
    category: str = PydanticField(..., min_length=1, max_length=100)
    unit: str = PydanticField(..., min_length=1, max_length=32)
    current_stock: float = PydanticField(default=0.0, ge=0)
    min_stock: float = PydanticField(default=0.0, ge=0)
    safety_stock: float = PydanticField(default=0.0, ge=0)
    unit_price: float = PydanticField(default=0.0, ge=0)
    annual_usage_qty: float = PydanticField(default=0.0, ge=0)
    xyz_class: Literal["X", "Y", "Z"] = "X"
    daily_usage_avg: float = PydanticField(default=0.0, ge=0)
    zone_code: str = PydanticField(default="A-01 (Xomashyo)", max_length=100)
    bin_location: str = PydanticField(default="R1-S01", max_length=64)
    supplier_name: str = PydanticField(default="", max_length=200)
    lead_time_days: int = PydanticField(default=3, ge=1)


class ItemCreate(ItemBase):
    pass


class ItemUpdate(BaseModel):
    sku: Optional[str] = PydanticField(default=None, min_length=1, max_length=64)
    name: Optional[str] = PydanticField(default=None, min_length=1, max_length=200)
    category: Optional[str] = PydanticField(default=None, min_length=1, max_length=100)
    unit: Optional[str] = PydanticField(default=None, min_length=1, max_length=32)
    current_stock: Optional[float] = PydanticField(default=None, ge=0)
    min_stock: Optional[float] = PydanticField(default=None, ge=0)
    safety_stock: Optional[float] = PydanticField(default=None, ge=0)
    unit_price: Optional[float] = PydanticField(default=None, ge=0)
    annual_usage_qty: Optional[float] = PydanticField(default=None, ge=0)
    xyz_class: Optional[Literal["X", "Y", "Z"]] = None
    daily_usage_avg: Optional[float] = PydanticField(default=None, ge=0)
    zone_code: Optional[str] = PydanticField(default=None, max_length=100)
    bin_location: Optional[str] = PydanticField(default=None, max_length=64)
    supplier_name: Optional[str] = PydanticField(default=None, max_length=200)
    lead_time_days: Optional[int] = PydanticField(default=None, ge=1)


class ItemRead(ItemBase):
    id: int
    abc_class: str
    stock_status: str
    total_value: float
    annual_consumption_value: float
    updated_at: datetime


class TransactionCreate(BaseModel):
    item_id: int
    type: Literal["IN", "OUT", "ADJUST"]
    quantity: float = PydanticField(..., ge=0)
    unit_price: Optional[float] = PydanticField(default=None, ge=0)
    reference_doc: str = PydanticField(default="", max_length=100)
    batch_code: str = PydanticField(default="", max_length=64)
    note: str = PydanticField(default="", max_length=500)


class TransactionRead(BaseModel):
    id: int
    item_id: int
    item_sku: str
    item_name: str
    item_unit: str
    type: str
    quantity: float
    unit_price: float
    total_amount: float
    reference_doc: str
    batch_code: str
    note: str
    created_at: datetime


class ProcurementItem(BaseModel):
    item_id: int
    sku: str
    name: str
    category: str
    unit: str
    abc_class: str
    stock_status: str
    current_stock: float
    min_stock: float
    safety_stock: float
    recommended_qty: float
    unit_price: float
    estimated_cost: float
    supplier_name: str
    lead_time_days: int


class ProcurementResponse(BaseModel):
    items: list[ProcurementItem]
    total_items: int
    critical_count: int
    low_count: int
    total_estimated_cost: float


class AbcDistributionEntry(BaseModel):
    abc_class: str
    label: str
    count: int
    stock_value: float
    annual_value: float
    share_percent: float


class StockMovementDay(BaseModel):
    date: str
    label: str
    in_qty: float
    out_qty: float
    in_value: float
    out_value: float


class DashboardResponse(BaseModel):
    total_stock_value: float
    total_skus: int
    critical_count: int
    low_count: int
    normal_count: int
    monthly_turnover_value: float
    abc_distribution: list[AbcDistributionEntry]
    stock_movements: list[StockMovementDay]
    critical_items: list[ItemRead]
    recent_transactions: list[TransactionRead]


# --- Yangi bo'limlar sxemalari ---


class ZoneSummary(BaseModel):
    zone_code: str
    item_count: int
    capacity_slots: int
    occupancy_percent: float
    total_value: float
    critical_count: int
    items: list[ItemRead]


class InventoryAuditEntry(BaseModel):
    item_id: int
    actual_stock: float = PydanticField(..., ge=0)
    note: Optional[str] = PydanticField(default=None, max_length=400)


class InventoryAuditRequest(BaseModel):
    reference_doc: Optional[str] = PydanticField(default=None, max_length=100)
    entries: list[InventoryAuditEntry]


class InventoryAuditResponse(BaseModel):
    adjusted_count: int
    unchanged_count: int
    transactions: list[TransactionRead]


class SupplierSummary(BaseModel):
    supplier_name: str
    sku_count: int
    avg_lead_time_days: float
    critical_count: int
    low_count: int
    total_stock_value: float
    items: list[ItemRead]


class AbcXyzCell(BaseModel):
    code: str
    abc_class: str
    xyz_class: str
    count: int
    total_value: float
    annual_value: float
    items: list[ItemRead]


class SlowMovingItem(BaseModel):
    item_id: int
    sku: str
    name: str
    category: str
    abc_class: str
    xyz_class: str
    current_stock: float
    unit: str
    total_value: float
    days_without_out: int
    last_movement_at: Optional[datetime]


class AnalyticsKpiResponse(BaseModel):
    inventory_turnover: float
    avg_storage_days: float
    total_stock_value: float
    annual_consumption_value: float
    matrix: list[AbcXyzCell]
    slow_moving_items: list[SlowMovingItem]
