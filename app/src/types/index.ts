// ==================== 用户与团队 ====================

export interface User {
  id: string;
  phone: string;
  realName: string;
  roles: string[];
  serviceProviderId: string;
  serviceProviderName: string;
  serviceProviderLevel: 1 | 2 | 3;
  status: TeamMemberStatus;
  lastLoginAt: string;
  createdAt: string;
  workbenchOrder?: WorkbenchModuleKey[];  // 工作台模块排序偏好
}

export type ServiceProviderStatus = 'auditing' | 'pending_sign' | 'active' | 'inactive' | 'rejected';

export interface ServiceProvider {
  id: string;
  name: string;                    // 公司名称
  level: 1 | 2 | 3;              // 服务商层级
  parentId: string | null;         // 父级服务商 ID
  contactPerson: string;           // 超级管理员姓名
  contactPhone: string;            // 超级管理员手机号
  superAdminPassword: string;      // 超级管理员密码（demo 明文，生产需加密）
  accountExpiredAt: string | null; // 账号到期时间
  email: string;                   // 电子邮箱
  province?: string;               // 代理省份
  city?: string;                   // 代理城市
  district?: string;               // 代理区县
  relatedFubeiAgentId?: string;    // 关联付呗代理商 ID
  relatedFubeiAgentName?: string;  // 关联付呗代理商名称
  remark: string;                  // 备注
  status: ServiceProviderStatus;
  deviceCount: number;
  merchantCount: number;
  createdAt: string;
  workbenchModules?: WorkbenchModuleConfig;  // 该服务商下所有人员的模块可见池
  devicePermissions?: DevicePermissionsConfig;  // 该服务商的设备相关权限
}

export type TeamMemberStatus = 'active' | 'disabled';
export type TeamMemberRole = string;

export interface TeamMember {
  id: string;
  realName: string;
  password: string;                // demo 明文，生产需加密
  phone: string;
  roles: string[];
  serviceProviderId: string;
  status: TeamMemberStatus;
  lastLoginAt: string;
  createdAt: string;
  // 实名认证
  realNameAuthStatus: RealNameAuthStatus;
  idCardNo?: string;
  idCardFrontPhoto?: string;
  idCardBackPhoto?: string;
  alipayAccount?: string;
  workbenchModules?: WorkbenchModuleConfig;   // 个人工作台模块可见配置
  workbenchOrder?: WorkbenchModuleKey[];       // 个人工作台模块排序
}

export type RealNameAuthStatus = 'unverified' | 'verifying' | 'verified' | 'failed';

export interface Role {
  id: string;
  code: string;                 // 角色编码，如 super_admin
  name: string;                 // 角色名称
  remark: string;               // 备注
  permissions: string[];        // 功能权限编码列表
  dataPermissions: string[];    // 数据权限编码列表
  serviceProviderId: string;    // 所属服务商 ID
  isSystem: boolean;            // 是否系统内置角色，不可删除
  createdAt: string;
  workbenchModules?: WorkbenchModuleConfig;  // 该角色可见的工作台模块
  dataModules?: DataModuleKey[];             // 该角色可见的数据模块
  subProviderDataScope?: 'all' | 'none'; // 下级服务商数据权限范围
}

export interface Permission {
  id: string;
  code: string;                 // 权限编码
  name: string;                 // 权限名称
  module: string;               // 所属模块
  type: 'function' | 'data';    // 权限类型
}

// ==================== 设备 ====================

export type DeviceStatus = 'online' | 'offline' | 'unbound' | 'fault';
export type DeviceModel = 'XZ-001' | 'XZ-001S';

export interface Device {
  id: string;
  sn: string;
  model: DeviceModel;
  firmwareVersion: string;
  isActivated: boolean;
  isBound: boolean;
  onlineStatus: 'online' | 'offline' | null; // null = 未激活
  merchantId: string | null;
  merchantName: string | null;
  storeId: string | null;
  boundAt: string | null;
  lastOnlineAt: string | null;
  serviceProviderId: string;
  createdAt: string;
  dailyVoiceCount: number; // 今日 AI 语音播报次数
  qrScanCount: number; // 营销二维码扫码次数
}

// ==================== 商户 ====================

export type MerchantStatus = 'active' | 'inactive';
export type IndustryType = '生鲜水果' | '便利店' | '餐饮小吃' | '茶饮烘焙' | '服装零售' | '美业养生' | '其他';

export type StoreStatus = 'operating' | 'suspended';

export interface Store {
  id: string;
  name: string;
  address: string;
  phone: string;
  photos: string[];
  merchantId: string;
  status: StoreStatus;
  createdAt: string;
  deviceIds: string[];
  dailyVoiceCount: number; // 绑定设备今日 AI 语音播报次数之和
  qrScanCount: number; // 绑定设备营销二维码扫码次数之和
  businessStart?: string; // 营业开始时间 HH:mm
  businessEnd?: string; // 营业结束时间 HH:mm
}

export interface Merchant {
  id: string;
  name: string;
  brandName?: string;
  industry: IndustryType;
  contactPerson: string; // 经营者/法人姓名
  contactPhone: string;  // 经营者/法人手机号
  status: MerchantStatus;
  serviceProviderId: string;
  creatorId?: string;           // 创建该商户的人员 ID
  creatorName?: string;        // 创建人显示名称（本级：姓名；跨级：公司名-姓名）
  activatedAt: string | null;
  createdAt: string;
  monthlyRevenue: number;
  stores: Store[];
  // 地址信息
  province?: string;
  city?: string;
  district?: string;
  address?: string;
  remark?: string;
  // 入网状态
  networkStatus: 'not_started' | 'pending' | 'approved' | 'rejected';
  alipayAuthStatus: 'unverified' | 'verified';
  wechatAuthStatus: 'unverified' | 'verified';
  // 结算信息
  settlementType?: 'D0' | 'T1';
  settlementBank?: string;
  settlementCardNo?: string;
  settlementCardHolder?: string;
  wechatRate?: number; // 费率，单位万分之几，例如 38 表示 0.38%
  alipayRate?: number;
  unionpayRate?: number;
}

// 新增商户弹窗表单字段
export interface MerchantCreateForm {
  merchantName: string;
  ownerName: string;
  ownerPhone: string;
  industry: IndustryType;
  storeName: string;
  storeAddress: string;
  storePhone: string;
  storePhotos: string[];
}

// 新增门店弹窗表单字段
export interface StoreCreateForm {
  storeName: string;
  storeAddress: string;
  storePhone: string;
  storePhotos: string[];
}

// 电子协议
export interface Agreement {
  id: string;
  title: string;
  signedAt: string;
  merchantId: string;
  content: string;
}

// ==================== 业务 ====================

export interface BusinessOrder {
  id: string;
  orderNo: string;
  type: 'device_sale' | 'incentive' | 'subscription';
  merchantName: string;
  amount: number;
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  createdAt: string;
}

export interface IncentiveRecord {
  id: string;
  type: 'first_activation' | 'tier_award';
  merchantName: string;
  amount: number;
  status: 'pending' | 'paid';
  createdAt: string;
  paidAt: string | null;
}

// AI 订阅订单
export interface SubscriptionOrder {
  id: string;
  orderNo: string;
  merchantId: string;
  merchantName: string;
  orderType: 'new' | 'renewal';
  subscriptionPeriod: '1m' | '3m' | '6m' | '1y';
  amount: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'cancelled';
  creatorId: string;
  createdAt: string;
}

// 跟进记录
export interface FollowUpRecord {
  id: string;
  merchantId: string;
  staffId: string;
  followType: 'renewal';
  content: string;
  result?: 'contacted' | 'agreed' | 'refused' | 'pending';
  nextFollowAt?: string;
  createdAt: string;
}

// 商户成员账号（登录账号）
export interface MerchantMemberAccount {
  id: string;
  merchantId: string;
  phone: string;
  password: string; // demo 明文
  createdAt: string;
}

// ==================== 数据 ====================

export interface DashboardOverview {
  // 经营概览
  business: {
    totalMerchants: number;
    activeMerchants: number;
    totalDevices: number;
    onlineDevices: number;
  };
  // 收入概览
  revenue: {
    total: number;
    hardwareProfit: number;      // 硬件差价收入
    aiSubscription: number;      // AI 订阅收入
    incentiveRebate: number;     // 激励返点收入
  };
  // 设备概览
  device: {
    activated: number;
    trialToPaidRate: number;
    renewalRate: number;
    afterSalesRate: number;
  };
}

export interface QuickAction {
  id: string;
  label: string;
  description: string;
  icon: string;
  color: string;
  route?: string;
  visible?: (user: User) => boolean;
}

export interface TodoItem {
  id: string;
  title: string;
  count?: number;
  priority: 'high' | 'medium' | 'low';
  route?: string;
}

export interface DashboardStats {
  totalDevices: number;
  onlineDevices: number;
  totalMerchants: number;
  activeMerchants: number;
  monthlyRevenue: number;
  monthlyGrowth: number;
  totalTeamMembers: number;
}

export interface ChartDataPoint {
  date: string;
  value: number;
}

export interface RevenueData {
  month: string;
  hardwareRevenue: number;
  incentiveRevenue: number;
  aiSubscriptionRevenue: number;
  totalRevenue: number;
}

// ==================== 对账 ====================

export type SettlementStatus = 'settled' | 'pending' | 'disputed';

export interface SettlementRecord {
  id: string;
  period: string;
  hardwareRevenue: number;
  incentiveRevenue: number;
  totalAmount: number;
  status: SettlementStatus;
  settledAt: string | null;
  createdAt: string;
}

export interface ReconciliationDetail {
  id: string;
  settlementId: string;
  orderNo: string;
  type: string;
  amount: number;
  merchantName: string;
  date: string;
}

// ==================== 工作台新增 ====================

export type TimeRange = 'today' | 'week' | 'month' | 'custom';

export interface CustomTimeRange {
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD
}

export interface Transaction {
  id: string;
  merchantId: string;
  merchantName: string;
  storeId?: string;
  storeName?: string;
  amount: number; // 交易金额，单位分
  count: number; // 交易笔数
  serviceProviderId: string;
  creatorId?: string;
  createdAt: string; // 交易日期
}

export type TodoType = 'merchant_reject' | 'risk_control' | 'device_repair' | 'certificate_expire' | 'provider_audit';

export type TodoStatus = 'pending' | 'processing' | 'done';

export interface Todo {
  id: string;
  type: TodoType;
  title: string;
  description: string;
  status: TodoStatus;
  priority: 'high' | 'medium' | 'low';
  merchantId?: string;
  merchantName?: string;
  deviceId?: string;
  deviceSn?: string;
  dueDate?: string;
  serviceProviderId: string;
  assigneeId?: string;
  route?: string;               // 点击跳转的目标路由
  createdAt: string;
}

export type MessageType = 'feature' | 'risk' | 'platform' | 'ai_expire';

export interface Message {
  id: string;
  type: MessageType;
  title: string;
  summary: string;
  content: string;
  isRead: boolean;
  serviceProviderId: string;
  userId?: string;
  merchantId?: string;
  merchantName?: string;
  createdAt: string;
}

export type EarningType = 'transaction_commission' | 'ai_subscription_commission' | 'hardware_incentive';

export interface Earning {
  id: string;
  type: EarningType;
  amount: number; // 单位分
  merchantId?: string;
  merchantName?: string;
  orderId?: string;
  serviceProviderId: string;
  creatorId?: string;
  createdAt: string;
  settledAt?: string | null;
}

// 工作台核心业务数据概览
export interface BusinessOverview {
  paymentAmount: number; // 交易金额，单位分
  paymentCount: number; // 交易笔数
  newMerchantCount: number; // 新增商户数
  newStoreCount: number; // 新增门店数
  trialMerchantCount: number; // 试用商户数
  subscriptionMerchantCount: number; // 订阅商户数
  renewalMerchantCount: number; // 续费商户数
  newBoundStoreCount: number; // 新增设备绑定门店数
}

// 工作台收益概览
export interface EarningOverview {
  totalAmount: number; // 预计收益总额
  transactionCommission: number; // 交易分佣
  aiSubscriptionCommission: number; // AI 订阅分佣
  hardwareIncentive: number; // 硬件激励
}

// ==================== 我的模块 ====================

// 登录审计日志（服务端持久化的完整字段）
// 前端 OperationLog 中的 login 类型使用同一格式
export interface LoginLog {
  id: string;
  // 操作人
  userId: string;
  userName: string;
  phone: string;
  serviceProviderId: string;   // 所属服务商
  // 登录方式
  loginMethod: 'password' | 'sms';
  // 设备/网络
  ip: string;
  device: string;
  location: string;
  // 结果
  result: 'success' | 'fail';
  failReason?: string;          // 失败原因（仅 fail 时）
  // 会话
  sessionId: string;            // 登录会话 ID，用于关联该次登录期间的所有操作
  // 协议
  agreementVersion?: string;    // 本次登录同意的协议版本号
  // 时间
  createdAt: string;
}

// ==================== 统一操作日志 ====================

export type OperationLogType =
  | 'login'         // 登录
  | 'merchant'      // 商户管理
  | 'store'         // 门店管理
  | 'device'        // 设备管理
  | 'sub_provider'  // 下级服务商
  | 'team'          // 人员账号
  | 'role'          // 角色权限
  | 'approval'      // 审批操作

export const OPERATION_LOG_CATEGORIES: { type: OperationLogType; label: string }[] = [
  { type: 'login', label: '登录' },
  { type: 'merchant', label: '商户管理' },
  { type: 'store', label: '门店管理' },
  { type: 'device', label: '设备管理' },
  { type: 'sub_provider', label: '下级服务商' },
  { type: 'team', label: '人员账号' },
  { type: 'role', label: '角色权限' },
  { type: 'approval', label: '审批操作' },
]

export interface OperationLog {
  id: string
  type: OperationLogType
  action: string
  targetType: string
  targetId?: string
  targetName?: string
  userId: string
  userName: string
  phone: string
  serviceProviderId?: string   // 操作人所属服务商（所有类型通用）
  detail?: string              // 附加信息；对于 login 类型，fail 时为失败原因
  ip: string
  device: string
  location: string
  result: 'success' | 'fail'
  createdAt: string
  // 以下仅 login 类型使用
  loginMethod?: 'password' | 'sms'    // 登录方式
  sessionId?: string                  // 登录会话 ID
  agreementVersion?: string           // 同意的协议版本号
}

export interface CommissionRecord {
  id: string;
  orderNo: string;
  type: 'transaction' | 'ai_subscription' | 'hardware';
  merchantName: string;
  amount: number; // 单位分
  status: 'pending' | 'settled';
  serviceProviderId: string;
  createdAt: string;
  settledAt: string | null;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  type: 'vat' | 'normal';
  title: string;
  taxNo: string;
  amount: number; // 单位分
  status: 'pending' | 'issued' | 'rejected';
  serviceProviderId: string;
  createdAt: string;
}

export interface ReconciliationBill {
  id: string;
  period: string; // 2026-06
  serviceProviderId: string;
  totalAmount: number; // 单位分
  commissionAmount: number; // 单位分
  invoiceAmount: number; // 单位分
  status: 'pending' | 'confirmed';
  createdAt: string;
}

export interface TrainingMaterial {
  id: string;
  title: string;
  type: 'guide' | 'course';
  cover?: string;
  summary: string;
  content: string;
  tags?: string[];           // 标签，如「新手必看」「热门推荐」
  recommend?: boolean;       // 是否推荐/精选
  banner?: boolean;          // 是否出现在 Banner 轮播
  createdAt: string;
}

export interface FeedbackTicket {
  id: string;
  type: 'consult' | 'complaint' | 'bug' | 'other';
  content: string;
  contact: string;
  images: string[];
  status: 'pending' | 'processing' | 'resolved';
  createdAt: string;
}

// ==================== 数据中心 ====================

export interface TeamRanking {
  id: string;
  name: string;
  newMerchants: number;
  activeMerchants: number;
  rank: number;
}

export interface StaffRanking {
  id: string;
  name: string;
  newMerchants: number;
  activeMerchants: number;
  newDevices: number;
  rank: number;
}

export interface AiPlaybackData {
  date: string;
  voiceCount: number;
  merchantCount: number;
}

export interface CouponData {
  issuedCount: number;
  redeemedCount: number;
  redemptionRate: number;
  issuedAmount: number;
  redeemedAmount: number;
}

export interface ConversionData {
  trialToPaidRate: number;
  renewalRate: number;
  trialCount: number;
  paidCount: number;
  renewalCount: number;
}

// ==================== 工作台模块配置 ====================

export type WorkbenchModuleKey = 'earning' | 'business' | 'essential' | 'todo' | 'message' | 'quick' | 'performance'

export const ALL_WORKBENCH_MODULES: WorkbenchModuleKey[] = ['earning', 'business', 'essential', 'todo', 'message', 'quick', 'performance']

export const WORKBENCH_MODULE_LABELS: Record<WorkbenchModuleKey, string> = {
  earning: '我的收益',
  business: '业务数据概览',
  essential: '展业必备',
  todo: '待办事项',
  message: '重点消息',
  quick: '常用功能',
  performance: '作业概览',
}

// ========== 设备权限配置 ==========
export type DevicePermissionKey = 'hardware_mall' | 'device_management' | 'ai_speaker_sales' | 'procurement_approval'

export type DevicePermissionsConfig = Record<DevicePermissionKey, boolean>

export const DEVICE_PERMISSION_LABELS: Record<DevicePermissionKey, string> = {
  hardware_mall: '硬件商城',
  device_management: '设备管理',
  ai_speaker_sales: 'AI 音响售卖',
  procurement_approval: '采购审核',
}

export type WorkbenchModuleConfig = Record<WorkbenchModuleKey, boolean>

// ==================== 数据模块权限配置 ====================

export type DataModuleKey = 'payment_analysis' | 'ai_analysis' | 'earning_data' | 'business_data' | 'device_data' | 'merchant_data'

export const ALL_DATA_MODULES: DataModuleKey[] = ['payment_analysis', 'ai_analysis', 'earning_data', 'business_data', 'device_data', 'merchant_data']

export const DATA_MODULE_LABELS: Record<DataModuleKey, string> = {
  payment_analysis: '支付分析',
  ai_analysis: 'AI 分析',
  earning_data: '收益数据',
  business_data: '业务数据',
  device_data: '设备数据',
  merchant_data: '商户数据',
}

export const DATA_MODULE_DESCRIPTIONS: Record<DataModuleKey, string> = {
  payment_analysis: '今日新增、商户概览、流失门店、交易概览',
  ai_analysis: '核心数据、播放数据、领券核销、转化分析',
  earning_data: '累计佣金、佣金明细',
  business_data: '套餐订单、续费管理',
  device_data: '设备列表、设备详情数据',
  merchant_data: '商户列表、商户详情各Tab数据',
}

