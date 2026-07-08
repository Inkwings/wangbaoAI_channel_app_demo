import type {
  User, Device, Merchant, BusinessOrder, IncentiveRecord,
  RevenueData, SettlementRecord, TeamMember, ServiceProvider,
  DashboardOverview, QuickAction, TodoItem, Store, Role, Permission,
  SubscriptionOrder, FollowUpRecord, MerchantMemberAccount,
  Transaction, Todo, Message, Earning, Agreement,
  CommissionRecord, Invoice, ReconciliationBill,
  TrainingMaterial, FeedbackTicket,
  OperationLog,
} from '@/types';

// ==================== 服务商 ====================
export const mockServiceProviders: ServiceProvider[] = [
  { id: 'sp-001', name: '华南省代科技公司', level: 1, parentId: null, contactPerson: '张建国', contactPhone: '13800001001', superAdminPassword: 'admin123', accountExpiredAt: '2027-12-31', email: 'admin@huangnan.com', province: '广东省', city: '广州市', district: '天河区', relatedFubeiAgentId: 'FB-001', relatedFubeiAgentName: '付呗广州总部', remark: '省级服务商', status: 'active', deviceCount: 2840, merchantCount: 1950, createdAt: '2026-01-15' },
  { id: 'sp-002', name: '深圳智联商贸', level: 2, parentId: 'sp-001', contactPerson: '李明', contactPhone: '13800001002', superAdminPassword: 'admin123', accountExpiredAt: '2027-12-31', email: 'admin@sz.com', province: '广东省', city: '深圳市', district: '南山区', relatedFubeiAgentId: 'FB-002', relatedFubeiAgentName: '付呗深圳分公司', remark: '', status: 'active', deviceCount: 820, merchantCount: 560, createdAt: '2026-02-01' },
  { id: 'sp-003', name: '广州汇通科技', level: 2, parentId: 'sp-001', contactPerson: '王芳', contactPhone: '13800001003', superAdminPassword: 'admin123', accountExpiredAt: '2027-12-31', email: 'admin@gz.com', province: '广东省', city: '广州市', district: '越秀区', relatedFubeiAgentId: 'FB-003', relatedFubeiAgentName: '付呗广州分公司', remark: '', status: 'active', deviceCount: 650, merchantCount: 430, createdAt: '2026-02-15' },
  { id: 'sp-004', name: '东莞创新数码', level: 3, parentId: 'sp-002', contactPerson: '赵强', contactPhone: '13800001004', superAdminPassword: 'admin123', accountExpiredAt: '2027-12-31', email: 'admin@dg.com', province: '广东省', city: '东莞市', district: '南城区', relatedFubeiAgentId: 'FB-004', relatedFubeiAgentName: '付呗东莞服务商', remark: '', status: 'active', deviceCount: 180, merchantCount: 120, createdAt: '2026-03-01' },
  { id: 'sp-005', name: '惠州鑫旺电子', level: 3, parentId: 'sp-002', contactPerson: '陈静', contactPhone: '13800001005', superAdminPassword: 'admin123', accountExpiredAt: '2027-12-31', email: 'admin@hz.com', province: '广东省', city: '惠州市', district: '惠城区', relatedFubeiAgentId: 'FB-005', relatedFubeiAgentName: '付呗惠州服务商', remark: '', status: 'active', deviceCount: 150, merchantCount: 100, createdAt: '2026-03-10' },
  { id: 'sp-006', name: '佛山鼎丰网络', level: 2, parentId: 'sp-001', contactPerson: '黄建国', contactPhone: '13800001009', superAdminPassword: 'admin123', accountExpiredAt: '2027-12-31', email: 'admin@fs.com', province: '广东省', city: '佛山市', district: '禅城区', relatedFubeiAgentId: 'FB-006', relatedFubeiAgentName: '付呗佛山服务商', remark: '', status: 'active', deviceCount: 420, merchantCount: 280, createdAt: '2026-03-01' },
  { id: 'sp-007', name: '珠海迅达科技', level: 2, parentId: 'sp-001', contactPerson: '林小红', contactPhone: '13800001010', superAdminPassword: 'admin123', accountExpiredAt: '2027-12-31', email: 'admin@zh.com', province: '广东省', city: '珠海市', district: '香洲区', relatedFubeiAgentId: 'FB-007', relatedFubeiAgentName: '付呗珠海服务商', remark: '', status: 'active', deviceCount: 0, merchantCount: 0, createdAt: '2026-06-20' },
  { id: 'sp-008', name: '华南展业服务有限公司', level: 1, parentId: null, contactPerson: '张建国', contactPhone: '13800001001', superAdminPassword: 'admin123', accountExpiredAt: '2027-12-31', email: 'admin@zhanye.com', province: '广东省', city: '深圳市', district: '南山区', relatedFubeiAgentId: 'FB-008', relatedFubeiAgentName: '付呗深圳总部', remark: '业务员所在服务商（演示用）', status: 'active', deviceCount: 0, merchantCount: 0, createdAt: '2026-01-15' },
  { id: 'sp-009', name: '华南财务结算中心', level: 1, parentId: null, contactPerson: '张建国', contactPhone: '13800001001', superAdminPassword: 'admin123', accountExpiredAt: '2027-12-31', email: 'admin@finance.com', province: '广东省', city: '广州市', district: '天河区', relatedFubeiAgentId: 'FB-009', relatedFubeiAgentName: '付呗财务中心', remark: '财务所在服务商（演示用）', status: 'active', deviceCount: 0, merchantCount: 0, createdAt: '2026-01-15' },
];

// ==================== 当前登录用户 ====================
export const mockCurrentUser: User = {
  id: 'user-001',
  phone: '13800001001',
  realName: '张建国',
  roles: ['admin'],
  serviceProviderId: 'sp-001',
  serviceProviderName: '华南省代科技公司',
  serviceProviderLevel: 1,
  status: 'active',
  lastLoginAt: '2026-06-26 08:30:00',
  createdAt: '2026-01-15',
};

// ==================== 团队成员 ====================
// 注意：password 为 per-account 初始默认密码，仅在新手机号首次注册时使用。
// 首次登录改密后，实际密码存储在手机号维度的 xiaozhan_password 中，
// 同一手机号下所有角色账号共用该密码。
export const mockTeamMembers: TeamMember[] = [
  { id: 'tm-001', realName: '张建国', password: 'admin123', phone: '13800001001', roles: ['super_admin'], serviceProviderId: 'sp-001', status: 'active', lastLoginAt: '2026-06-26 08:30', createdAt: '2026-01-15', realNameAuthStatus: 'verified', idCardNo: '440111199001011234', idCardFrontPhoto: '', idCardBackPhoto: '', alipayAccount: 'zhangjg@alipay.com' },
  { id: 'tm-011', realName: '张建国', password: 'admin123', phone: '13800001001', roles: ['operator'], serviceProviderId: 'sp-008', status: 'active', lastLoginAt: '2026-06-25 10:00', createdAt: '2026-01-15', realNameAuthStatus: 'verified' },
  { id: 'tm-012', realName: '张建国', password: 'admin123', phone: '13800001001', roles: ['finance'], serviceProviderId: 'sp-009', status: 'active', lastLoginAt: '2026-06-24 15:30', createdAt: '2026-01-15', realNameAuthStatus: 'verified' },
  { id: 'tm-002', realName: '李伟', password: 'admin123', phone: '13800001002', roles: ['finance'], serviceProviderId: 'sp-001', status: 'active', lastLoginAt: '2026-06-26 09:15', createdAt: '2026-01-20', realNameAuthStatus: 'verified' },
  { id: 'tm-003', realName: '王小明', password: 'admin123', phone: '13800001003', roles: ['operator'], serviceProviderId: 'sp-001', status: 'active', lastLoginAt: '2026-06-25 18:20', createdAt: '2026-02-01', realNameAuthStatus: 'unverified' },
  { id: 'tm-004', realName: '陈丽', password: 'admin123', phone: '13800001004', roles: ['operator'], serviceProviderId: 'sp-001', status: 'active', lastLoginAt: '2026-06-26 07:45', createdAt: '2026-02-15', realNameAuthStatus: 'unverified' },
  { id: 'tm-005', realName: '刘鑫', password: 'admin123', phone: '13800001005', roles: ['operator'], serviceProviderId: 'sp-001', status: 'disabled', lastLoginAt: '2026-06-20 10:00', createdAt: '2026-03-01', realNameAuthStatus: 'unverified' },
  { id: 'tm-006', realName: '赵阳', password: 'admin123', phone: '13800001006', roles: ['operator'], serviceProviderId: 'sp-001', status: 'active', lastLoginAt: '2026-06-25 16:30', createdAt: '2026-03-10', realNameAuthStatus: 'verifying' },
  { id: 'tm-007', realName: '孙倩', password: 'admin123', phone: '13800001007', roles: ['operator'], serviceProviderId: 'sp-001', status: 'disabled', lastLoginAt: '2026-05-01 09:00', createdAt: '2026-03-20', realNameAuthStatus: 'unverified' },
  { id: 'tm-008', realName: '周杰', password: 'admin123', phone: '13800001008', roles: ['operator'], serviceProviderId: 'sp-001', status: 'active', lastLoginAt: '2026-06-24 14:00', createdAt: '2026-04-01', realNameAuthStatus: 'failed' },
  // sp-002（深圳智联商贸 L2 服务商）团队人员
  { id: 'tm-009', realName: '何志强', password: 'admin123', phone: '13800001009', roles: ['super_admin'], serviceProviderId: 'sp-002', status: 'active', lastLoginAt: '2026-06-28 10:00', createdAt: '2026-02-01', realNameAuthStatus: 'verified' },
  { id: 'tm-010', realName: '徐晓燕', password: 'admin123', phone: '13800001010', roles: ['operator'], serviceProviderId: 'sp-002', status: 'active', lastLoginAt: '2026-06-28 09:00', createdAt: '2026-02-05', realNameAuthStatus: 'unverified' },
];

// ==================== 下级服务商 ====================
export const mockSubProviders: ServiceProvider[] = [
  { id: 'sp-013', name: '深圳南山服务商', level: 2, parentId: 'sp-001', contactPerson: '李明', contactPhone: '13800002001', superAdminPassword: 'admin123', accountExpiredAt: '2027-12-31', email: 'admin@ns.com', province: '广东省', city: '深圳市', district: '南山区', relatedFubeiAgentId: 'FB-002', relatedFubeiAgentName: '付呗深圳分公司', remark: '', status: 'active', deviceCount: 120, merchantCount: 86, createdAt: '2026-02-01' },
  { id: 'sp-014', name: '广州越秀服务商', level: 2, parentId: 'sp-001', contactPerson: '王芳', contactPhone: '13800002002', superAdminPassword: 'admin123', accountExpiredAt: '2027-12-31', email: 'admin@yx.com', province: '广东省', city: '广州市', district: '越秀区', relatedFubeiAgentId: 'FB-003', relatedFubeiAgentName: '付呗广州分公司', remark: '', status: 'auditing', deviceCount: 0, merchantCount: 0, createdAt: '2026-02-15' },
  { id: 'sp-015', name: '东莞南城服务商', level: 3, parentId: 'sp-013', contactPerson: '赵强', contactPhone: '13800002003', superAdminPassword: 'admin123', accountExpiredAt: '2027-12-31', email: 'admin@dg.com', province: '广东省', city: '东莞市', district: '南城区', relatedFubeiAgentId: 'FB-004', relatedFubeiAgentName: '付呗东莞服务商', remark: '', status: 'pending_sign', deviceCount: 0, merchantCount: 0, createdAt: '2026-03-01' },
  { id: 'sp-016', name: '惠州惠城服务商', level: 3, parentId: 'sp-013', contactPerson: '陈静', contactPhone: '13800002004', superAdminPassword: 'admin123', accountExpiredAt: '2027-12-31', email: 'admin@hz.com', province: '广东省', city: '惠州市', district: '惠城区', relatedFubeiAgentId: 'FB-005', relatedFubeiAgentName: '付呗惠州服务商', remark: '', status: 'inactive', deviceCount: 0, merchantCount: 0, createdAt: '2026-03-10' },
];

// ==================== 设备 ====================
export const mockDevices: Device[] = [
  { id: 'dev-001', sn: 'XZ20260601001', model: 'XZ-001S', firmwareVersion: 'v1.2.3', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260115-00001', merchantName: '鲜果汇水果店', storeId: 's-0101', boundAt: '2026-06-01', lastOnlineAt: '2026-06-26 22:30', serviceProviderId: 'sp-001', createdAt: '2026-05-20', dailyVoiceCount: 128, qrScanCount: 45 },
  { id: 'dev-002', sn: 'XZ20260601002', model: 'XZ-001', firmwareVersion: 'v1.2.3', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260115-00002', merchantName: '每日鲜生鲜超市', storeId: 's-0102', boundAt: '2026-06-02', lastOnlineAt: '2026-06-26 22:28', serviceProviderId: 'sp-001', createdAt: '2026-05-20', dailyVoiceCount: 256, qrScanCount: 112 },
  { id: 'dev-003', sn: 'XZ20260601003', model: 'XZ-001S', firmwareVersion: 'v1.2.2', isActivated: true, isBound: true, onlineStatus: 'offline', merchantId: 'M-20260201-00001', merchantName: '美味源小吃店', storeId: 's-0103', boundAt: '2026-06-03', lastOnlineAt: '2026-06-25 18:00', serviceProviderId: 'sp-001', createdAt: '2026-05-21', dailyVoiceCount: 0, qrScanCount: 0 },
  { id: 'dev-004', sn: 'XZ20260601004', model: 'XZ-001', firmwareVersion: 'v1.2.3', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260301-00001', merchantName: '茶语时光烘焙坊', storeId: 's-0301', boundAt: '2026-06-04', lastOnlineAt: '2026-06-26 22:15', serviceProviderId: 'sp-001', createdAt: '2026-05-21', dailyVoiceCount: 89, qrScanCount: 23 },
  { id: 'dev-005', sn: 'XZ20260601005', model: 'XZ-001S', firmwareVersion: 'v1.2.3', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260401-00001', merchantName: '乐享便利店', storeId: 's-0302', boundAt: '2026-06-05', lastOnlineAt: '2026-06-24 09:00', serviceProviderId: 'sp-001', createdAt: '2026-05-22', dailyVoiceCount: 12, qrScanCount: 8 },
  { id: 'dev-006', sn: 'XZ20260601006', model: 'XZ-001', firmwareVersion: 'v1.2.3', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260415-00001', merchantName: '风味烧烤城', storeId: 's-0601', boundAt: '2026-06-08', lastOnlineAt: '2026-06-26 22:20', serviceProviderId: 'sp-001', createdAt: '2026-05-25', dailyVoiceCount: 167, qrScanCount: 67 },
  { id: 'dev-007', sn: 'XZ20260601007', model: 'XZ-001S', firmwareVersion: 'v1.2.3', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260501-00001', merchantName: '好味来砂锅粥', storeId: 's-0303', boundAt: '2026-06-10', lastOnlineAt: '2026-06-26 22:10', serviceProviderId: 'sp-001', createdAt: '2026-05-28', dailyVoiceCount: 203, qrScanCount: 89 },
  { id: 'dev-008', sn: 'XZ20260601008', model: 'XZ-001', firmwareVersion: 'v1.2.2', isActivated: false, isBound: false, onlineStatus: null, merchantId: null, merchantName: null, storeId: null, boundAt: null, lastOnlineAt: null, serviceProviderId: 'sp-001', createdAt: '2026-06-01', dailyVoiceCount: 0, qrScanCount: 0 },
  { id: 'dev-009', sn: 'XZ20260601009', model: 'XZ-001', firmwareVersion: 'v1.2.2', isActivated: false, isBound: false, onlineStatus: null, merchantId: null, merchantName: null, storeId: null, boundAt: null, lastOnlineAt: null, serviceProviderId: 'sp-001', createdAt: '2026-06-01', dailyVoiceCount: 0, qrScanCount: 0 },
  { id: 'dev-010', sn: 'XZ20260601010', model: 'XZ-001S', firmwareVersion: 'v1.2.3', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260315-00001', merchantName: '丽人美发沙龙', storeId: 's-0401', boundAt: '2026-06-12', lastOnlineAt: '2026-06-26 22:05', serviceProviderId: 'sp-001', createdAt: '2026-06-02', dailyVoiceCount: 145, qrScanCount: 56 },
  { id: 'dev-011', sn: 'XZ20260601011', model: 'XZ-001', firmwareVersion: 'v1.2.3', isActivated: true, isBound: true, onlineStatus: 'offline', merchantId: 'M-20260601-00001', merchantName: '潮人服装店', storeId: 's-0402', boundAt: '2026-06-15', lastOnlineAt: '2026-06-24 20:00', serviceProviderId: 'sp-001', createdAt: '2026-06-05', dailyVoiceCount: 0, qrScanCount: 12 },
  { id: 'dev-012', sn: 'XZ20260601012', model: 'XZ-001S', firmwareVersion: 'v1.2.3', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260515-00001', merchantName: '智慧咖啡馆', storeId: 's-0801', boundAt: '2026-06-18', lastOnlineAt: '2026-06-26 21:50', serviceProviderId: 'sp-001', createdAt: '2026-06-08', dailyVoiceCount: 76, qrScanCount: 34 },
  // ====== 今日/本月新增激活设备（作业概览演示用） ======
  { id: 'dev-013', sn: 'XZ20260705001', model: 'XZ-001S', firmwareVersion: 'v2.0.0', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260701-00001', merchantName: '鲜果汇龙华分店', storeId: 's-0602', boundAt: '2026-07-05', lastOnlineAt: '2026-07-05 16:30', serviceProviderId: 'sp-001', createdAt: '2026-07-01', dailyVoiceCount: 88, qrScanCount: 32 },
  { id: 'dev-014', sn: 'XZ20260705002', model: 'XZ-001', firmwareVersion: 'v2.0.0', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260415-00001', merchantName: '风味烧烤城', storeId: 's-0601', boundAt: '2026-07-05', lastOnlineAt: '2026-07-05 17:00', serviceProviderId: 'sp-001', createdAt: '2026-07-01', dailyVoiceCount: 45, qrScanCount: 15 },
  { id: 'dev-015', sn: 'XZ20260702001', model: 'XZ-001S', firmwareVersion: 'v2.0.0', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260501-00001', merchantName: '好味来砂锅粥', storeId: 's-0303', boundAt: '2026-07-02', lastOnlineAt: '2026-07-05 15:45', serviceProviderId: 'sp-001', createdAt: '2026-07-01', dailyVoiceCount: 178, qrScanCount: 66 },
  { id: 'dev-016', sn: 'XZ20260704001', model: 'XZ-001', firmwareVersion: 'v2.0.0', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260615-00001', merchantName: '悦读时光书吧', storeId: 's-0802', boundAt: '2026-07-04', lastOnlineAt: '2026-07-05 14:20', serviceProviderId: 'sp-001', createdAt: '2026-07-02', dailyVoiceCount: 33, qrScanCount: 10 },
  { id: 'dev-017', sn: 'XZ20260705003', model: 'XZ-001S', firmwareVersion: 'v2.0.0', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260401-00001', merchantName: '乐享便利店', storeId: 's-0302', boundAt: '2026-07-05', lastOnlineAt: '2026-07-05 16:00', serviceProviderId: 'sp-001', createdAt: '2026-07-02', dailyVoiceCount: 40, qrScanCount: 18 },
  // ====== 补充演示设备数据 ======
  { id: 'dev-018', sn: 'XZ20260705004', model: 'XZ-001S', firmwareVersion: 'v2.0.0', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260601-00001', merchantName: '潮人服装店', storeId: 's-0402', boundAt: '2026-07-05', lastOnlineAt: '2026-07-05 17:30', serviceProviderId: 'sp-001', createdAt: '2026-07-03', dailyVoiceCount: 210, qrScanCount: 88 },
  { id: 'dev-019', sn: 'XZ20260705005', model: 'XZ-001S', firmwareVersion: 'v2.0.0', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260315-00001', merchantName: '丽人美发沙龙', storeId: 's-0401', boundAt: '2026-07-05', lastOnlineAt: '2026-07-05 18:00', serviceProviderId: 'sp-001', createdAt: '2026-07-03', dailyVoiceCount: 95, qrScanCount: 40 },
  { id: 'dev-020', sn: 'XZ20260702002', model: 'XZ-001', firmwareVersion: 'v2.0.0', isActivated: true, isBound: true, onlineStatus: 'online', merchantId: 'M-20260415-00001', merchantName: '风味烧烤城', storeId: 's-0601', boundAt: '2026-07-03', lastOnlineAt: '2026-07-05 15:30', serviceProviderId: 'sp-001', createdAt: '2026-07-02', dailyVoiceCount: 72, qrScanCount: 28 },
];

// ==================== 商户 ====================
export const mockStoresByMerchant: Record<string, Store[]> = {
  'M-20260115-00001': [
    { id: 's-001', name: '鲜果汇水果店（南山店）', industry: '生鲜水果', address: '深圳市南山区科技路88号', phone: '13900001001', photos: [], merchantId: 'M-20260115-00001', status: 'operating', createdAt: '2026-05-15', deviceIds: ['dev-001'], dailyVoiceCount: 128, qrScanCount: 45 },
  ],
  'M-20260115-00002': [
    { id: 's-002', name: '每日鲜生鲜超市', industry: '其他', address: '深圳市福田区华强北路20号', phone: '13900001002', photos: [], merchantId: 'M-20260115-00002', status: 'operating', createdAt: '2026-05-18', deviceIds: ['dev-002'], dailyVoiceCount: 256, qrScanCount: 112 },
  ],
  'M-20260115-00003': [
    { id: 's-003', name: '美味源小吃店', industry: '餐饮小吃', address: '深圳市龙华区民治路55号', phone: '13900001003', photos: [], merchantId: 'M-20260115-00003', status: 'operating', createdAt: '2026-05-20', deviceIds: ['dev-003'], dailyVoiceCount: 0, qrScanCount: 0 },
  ],
  'M-20260115-00004': [
    { id: 's-004', name: '茶语时光烘焙坊', industry: '茶饮烘焙', address: '深圳市南山区海岸城3楼', phone: '13900001004', photos: [], merchantId: 'M-20260115-00004', status: 'operating', createdAt: '2026-05-22', deviceIds: ['dev-004'], dailyVoiceCount: 89, qrScanCount: 23 },
  ],
  'M-20260115-00005': [
    { id: 's-005', name: '优品便利店', industry: '便利店', address: '深圳市宝安区新安路12号', phone: '13900001005', photos: [], merchantId: 'M-20260115-00005', status: 'operating', createdAt: '2026-05-25', deviceIds: ['dev-005'], dailyVoiceCount: 12, qrScanCount: 8 },
  ],
  'M-20260115-00006': [
    { id: 's-006', name: '四季鲜果园', industry: '生鲜水果', address: '深圳市龙岗区龙城路76号', phone: '13900001006', photos: [], merchantId: 'M-20260115-00006', status: 'operating', createdAt: '2026-06-01', deviceIds: ['dev-006'], dailyVoiceCount: 167, qrScanCount: 67 },
  ],
  'M-20260115-00007': [
    { id: 's-007', name: '老味道快餐店', industry: '餐饮小吃', address: '深圳市罗湖区东门路33号', phone: '13900001007', photos: [], merchantId: 'M-20260115-00007', status: 'operating', createdAt: '2026-06-03', deviceIds: ['dev-007'], dailyVoiceCount: 203, qrScanCount: 89 },
  ],
  'M-20260115-00008': [
    { id: 's-008', name: '乐享茶饮店', industry: '茶饮烘焙', address: '深圳市南山区学府路44号', phone: '13900001008', photos: [], merchantId: 'M-20260115-00008', status: 'operating', createdAt: '2026-06-05', deviceIds: ['dev-010'], dailyVoiceCount: 145, qrScanCount: 56 },
  ],
  'M-20260115-00009': [
    { id: 's-009', name: '新潮服装店', industry: '服装零售', address: '深圳市福田区华强南路60号', phone: '13900001009', photos: [], merchantId: 'M-20260115-00009', status: 'operating', createdAt: '2026-06-08', deviceIds: ['dev-011'], dailyVoiceCount: 0, qrScanCount: 12 },
  ],
  'M-20260115-00010': [
    { id: 's-010', name: '美佳美容养生馆', industry: '美业养生', address: '深圳市南山区后海路15号', phone: '13900001010', photos: [], merchantId: 'M-20260115-00010', status: 'operating', createdAt: '2026-06-10', deviceIds: ['dev-012'], dailyVoiceCount: 76, qrScanCount: 34 },
  ],
  'M-20260115-00011': [
    { id: 's-011', name: '兴旺生鲜批发', industry: '其他', address: '深圳市宝安区西乡街道', phone: '13900001011', photos: [], merchantId: 'M-20260115-00011', status: 'suspended', createdAt: '2026-06-20', deviceIds: [], dailyVoiceCount: 0, qrScanCount: 0 },
  ],
  'M-20260120-00001': [
    { id: 's-012', name: '精品便利店（福田店）', industry: '便利店', address: '深圳市福田区福华路88号', phone: '13900001012', photos: [], merchantId: 'M-20260120-00001', status: 'suspended', createdAt: '2026-05-10', deviceIds: [], dailyVoiceCount: 0, qrScanCount: 0 },
  ],
};

export const mockMerchants: Merchant[] = [
  // ====== tm-001 张建国（超管，sp-001）=====
  {
    id: 'M-20260115-00001', name: '鲜果汇水果店', industry: '生鲜水果',
    contactPerson: '林老板', contactPhone: '13900001101', status: 'active',
    serviceProviderId: 'sp-001', creatorId: 'tm-001', creatorName: '张建国', activatedAt: '2026-06-15', createdAt: '2026-01-15',
    monthlyRevenue: 28000, province: '广东省', city: '深圳市', district: '南山区', address: '科技园路88号',
    networkStatus: 'approved', alipayAuthStatus: 'verified', wechatAuthStatus: 'verified',
    settlementType: 'D0', stores: [
      { id: 's-0101', name: '鲜果汇科技园店', industry: '生鲜水果', address: '科技园路88号', phone: '13900001101', photos: [], merchantId: 'M-20260115-00001', status: 'operating', createdAt: '2026-01-15', deviceIds: [], dailyVoiceCount: 156, qrScanCount: 42, businessStart: '08:00', businessEnd: '22:00' },
    ],
  },
  {
    id: 'M-20260115-00002', name: '每日鲜生鲜超市', industry: '生鲜水果',
    contactPerson: '王经理', contactPhone: '13900001102', status: 'active',
    serviceProviderId: 'sp-001', creatorId: 'tm-001', creatorName: '张建国', activatedAt: '2026-06-20', createdAt: '2026-01-20',
    monthlyRevenue: 45000, province: '广东省', city: '广州市', district: '天河区', address: '天河路200号',
    networkStatus: 'approved', alipayAuthStatus: 'verified', wechatAuthStatus: 'verified',
    settlementType: 'T1', stores: [
      { id: 's-0102', name: '每日鲜天河店', industry: '其他', address: '天河路200号', phone: '13900001102', photos: [], merchantId: 'M-20260115-00002', status: 'operating', createdAt: '2026-01-20', deviceIds: [], dailyVoiceCount: 210, qrScanCount: 68, businessStart: '07:30', businessEnd: '23:00' },
    ],
  },
  {
    id: 'M-20260201-00001', name: '美味源小吃店', industry: '餐饮小吃',
    contactPerson: '陈老板', contactPhone: '13900001103', status: 'active',
    serviceProviderId: 'sp-001', creatorId: 'tm-001', creatorName: '张建国', activatedAt: '2026-06-25', createdAt: '2026-02-01',
    monthlyRevenue: 12000, province: '广东省', city: '深圳市', district: '宝安区', address: '西乡大道55号',
    networkStatus: 'approved', alipayAuthStatus: 'verified', wechatAuthStatus: 'unverified',
    settlementType: 'D0', stores: [
      { id: 's-0103', name: '美味源宝安店', industry: '其他', address: '西乡大道55号', phone: '13900001103', photos: [], merchantId: 'M-20260201-00001', status: 'operating', createdAt: '2026-02-01', deviceIds: [], dailyVoiceCount: 95, qrScanCount: 30, businessStart: '09:00', businessEnd: '21:00' },
    ],
  },
  // ====== 历史引用商户（保留原ID，设备和交易数据中有外键引用）=====
  { id: 'M-20260115-00003', name: '美味源小吃店', industry: '餐饮小吃', contactPerson: '陈老板', contactPhone: '13900001103', status: 'active', serviceProviderId: 'sp-001', creatorId: 'tm-001', creatorName: '张建国', activatedAt: '2026-06-25', createdAt: '2026-02-01', monthlyRevenue: 12000, networkStatus: 'approved', alipayAuthStatus: 'verified', wechatAuthStatus: 'unverified', settlementType: 'D0', stores: [] },
  { id: 'M-20260115-00004', name: '茶语时光烘焙坊', industry: '茶饮烘焙', contactPerson: '赵姐', contactPhone: '13900002101', status: 'active', serviceProviderId: 'sp-001', creatorId: 'tm-003', creatorName: '王小明', activatedAt: '2026-06-18', createdAt: '2026-03-01', monthlyRevenue: 18000, networkStatus: 'approved', alipayAuthStatus: 'verified', wechatAuthStatus: 'verified', settlementType: 'D0', stores: [] },
  { id: 'M-20260115-00005', name: '优品便利店', industry: '便利店', contactPerson: '吴先生', contactPhone: '13900002102', status: 'active', serviceProviderId: 'sp-001', creatorId: 'tm-003', creatorName: '王小明', activatedAt: '2026-07-01', createdAt: '2026-04-01', monthlyRevenue: 8500, networkStatus: 'approved', alipayAuthStatus: 'unverified', wechatAuthStatus: 'unverified', stores: [] },
  { id: 'M-20260115-00006', name: '四季鲜果园', industry: '生鲜水果', contactPerson: '商户联系人', contactPhone: '13900000006', status: 'active', serviceProviderId: 'sp-001', creatorId: 'tm-006', creatorName: '赵阳', activatedAt: '2026-06-01', createdAt: '2026-01-15', monthlyRevenue: 10000, networkStatus: 'approved', alipayAuthStatus: 'unverified', wechatAuthStatus: 'unverified', stores: [] },
  { id: 'M-20260115-00007', name: '老味道快餐店', industry: '餐饮小吃', contactPerson: '商户联系人', contactPhone: '13900000007', status: 'active', serviceProviderId: 'sp-001', creatorId: 'tm-004', creatorName: '陈丽', activatedAt: '2026-06-01', createdAt: '2026-01-15', monthlyRevenue: 10000, networkStatus: 'approved', alipayAuthStatus: 'unverified', wechatAuthStatus: 'unverified', stores: [] },
  { id: 'M-20260115-00008', name: '乐享茶饮店', industry: '茶饮烘焙', contactPerson: '商户联系人', contactPhone: '13900000008', status: 'active', serviceProviderId: 'sp-001', creatorId: 'tm-008', creatorName: '周杰', activatedAt: '2026-06-01', createdAt: '2026-01-15', monthlyRevenue: 10000, networkStatus: 'approved', alipayAuthStatus: 'unverified', wechatAuthStatus: 'unverified', stores: [] },
  { id: 'M-20260115-00009', name: '新潮服装店', industry: '服装零售', contactPerson: '商户联系人', contactPhone: '13900000009', status: 'active', serviceProviderId: 'sp-001', creatorId: 'tm-006', creatorName: '赵阳', activatedAt: '2026-06-01', createdAt: '2026-01-15', monthlyRevenue: 10000, networkStatus: 'approved', alipayAuthStatus: 'unverified', wechatAuthStatus: 'unverified', stores: [] },
  { id: 'M-20260115-00010', name: '美佳美容养生馆', industry: '美业养生', contactPerson: '商户联系人', contactPhone: '13900000010', status: 'active', serviceProviderId: 'sp-001', creatorId: 'tm-004', creatorName: '陈丽', activatedAt: '2026-06-01', createdAt: '2026-01-15', monthlyRevenue: 10000, networkStatus: 'approved', alipayAuthStatus: 'unverified', wechatAuthStatus: 'unverified', stores: [] },
  { id: 'M-20260115-00011', name: '兴旺生鲜批发', industry: '生鲜水果', contactPerson: '商户联系人', contactPhone: '13900000011', status: 'active', serviceProviderId: 'sp-001', creatorId: 'tm-001', creatorName: '张建国', activatedAt: '2026-06-01', createdAt: '2026-01-15', monthlyRevenue: 10000, networkStatus: 'approved', alipayAuthStatus: 'unverified', wechatAuthStatus: 'unverified', stores: [] },
  { id: 'M-20260120-00001', name: '精品便利店', industry: '便利店', contactPerson: '商户联系人', contactPhone: '13900000001', status: 'active', serviceProviderId: 'sp-001', creatorId: 'tm-008', creatorName: '周杰', activatedAt: '2026-06-01', createdAt: '2026-01-15', monthlyRevenue: 10000, networkStatus: 'approved', alipayAuthStatus: 'unverified', wechatAuthStatus: 'unverified', stores: [] },
  // ====== tm-001 张建国（超管，sp-001）新商户 ======
  {
    id: 'M-20260301-00001', name: '茶语时光烘焙坊', industry: '茶饮烘焙',
    contactPerson: '赵姐', contactPhone: '13900002101', status: 'active',
    serviceProviderId: 'sp-001', creatorId: 'tm-003', creatorName: '王小明', activatedAt: '2026-06-18', createdAt: '2026-03-01',
    monthlyRevenue: 18000, province: '广东省', city: '深圳市', district: '福田区', address: '华强北路100号',
    networkStatus: 'approved', alipayAuthStatus: 'verified', wechatAuthStatus: 'verified',
    settlementType: 'D0', stores: [
      { id: 's-0301', name: '茶语时光华强北店', industry: '茶饮烘焙', address: '华强北路100号', phone: '13900002101', photos: [], merchantId: 'M-20260301-00001', status: 'operating', createdAt: '2026-03-01', deviceIds: [], dailyVoiceCount: 120, qrScanCount: 35, businessStart: '08:30', businessEnd: '21:30' },
    ],
  },
  {
    id: 'M-20260401-00001', name: '乐享便利店', industry: '便利店',
    contactPerson: '吴先生', contactPhone: '13900002102', status: 'active',
    serviceProviderId: 'sp-001', creatorId: 'tm-003', creatorName: '王小明', activatedAt: '2026-07-01', createdAt: '2026-04-01',
    monthlyRevenue: 8500, province: '广东省', city: '东莞市', district: '南城区', address: '鸿福路66号',
    networkStatus: 'approved', alipayAuthStatus: 'unverified', wechatAuthStatus: 'unverified',
    stores: [
      { id: 's-0302', name: '乐享便利店南城店', industry: '便利店', address: '鸿福路66号', phone: '13900002102', photos: [], merchantId: 'M-20260401-00001', status: 'operating', createdAt: '2026-04-01', deviceIds: [], dailyVoiceCount: 52, qrScanCount: 18, businessStart: '06:00', businessEnd: '23:59' },
    ],
  },
  {
    id: 'M-20260501-00001', name: '好味来砂锅粥', industry: '餐饮小吃',
    contactPerson: '刘大厨', contactPhone: '13900002103', status: 'active',
    serviceProviderId: 'sp-001', creatorId: 'tm-003', creatorName: '王小明', activatedAt: '2026-07-03', createdAt: '2026-05-01',
    monthlyRevenue: 22000, province: '广东省', city: '深圳市', district: '龙岗区', address: '龙城大道120号',
    networkStatus: 'pending', alipayAuthStatus: 'unverified', wechatAuthStatus: 'unverified',
    stores: [
      { id: 's-0303', name: '好味来龙岗店', industry: '其他', address: '龙城大道120号', phone: '13900002103', photos: [], merchantId: 'M-20260501-00001', status: 'operating', createdAt: '2026-05-01', deviceIds: [], dailyVoiceCount: 88, qrScanCount: 25, businessStart: '10:00', businessEnd: '02:00' },
    ],
  },
  // ====== tm-004 陈丽（业务员，sp-001）=====
  {
    id: 'M-20260315-00001', name: '丽人美发沙龙', industry: '美业养生',
    contactPerson: '陈女士', contactPhone: '13900003101', status: 'active',
    serviceProviderId: 'sp-001', creatorId: 'tm-004', creatorName: '陈丽', activatedAt: '2026-06-22', createdAt: '2026-03-15',
    monthlyRevenue: 15000, province: '广东省', city: '深圳市', district: '罗湖区', address: '深南东路300号',
    networkStatus: 'approved', alipayAuthStatus: 'verified', wechatAuthStatus: 'verified',
    settlementType: 'T1', stores: [
      { id: 's-0401', name: '丽人美发罗湖店', industry: '其他', address: '深南东路300号', phone: '13900003101', photos: [], merchantId: 'M-20260315-00001', status: 'operating', createdAt: '2026-03-15', deviceIds: [], dailyVoiceCount: 65, qrScanCount: 12, businessStart: '09:30', businessEnd: '21:00' },
    ],
  },
  {
    id: 'M-20260601-00001', name: '潮人服装店', industry: '服装零售',
    contactPerson: '周店长', contactPhone: '13900003102', status: 'active',
    serviceProviderId: 'sp-001', creatorId: 'tm-004', creatorName: '陈丽', activatedAt: '2026-07-02', createdAt: '2026-06-01',
    monthlyRevenue: 9500, province: '广东省', city: '深圳市', district: '南山区', address: '海岸城购物中心2F',
    networkStatus: 'approved', alipayAuthStatus: 'unverified', wechatAuthStatus: 'unverified',
    stores: [
      { id: 's-0402', name: '潮人服装海岸城店', industry: '服装零售', address: '海岸城购物中心2F', phone: '13900003102', photos: [], merchantId: 'M-20260601-00001', status: 'operating', createdAt: '2026-06-01', deviceIds: [], dailyVoiceCount: 28, qrScanCount: 8, businessStart: '10:00', businessEnd: '22:00' },
    ],
  },
  // ====== tm-006 赵阳（业务员，sp-001）=====
  {
    id: 'M-20260415-00001', name: '风味烧烤城', industry: '餐饮小吃',
    contactPerson: '马老板', contactPhone: '13900004101', status: 'active',
    serviceProviderId: 'sp-001', creatorId: 'tm-006', creatorName: '赵阳', activatedAt: '2026-06-28', createdAt: '2026-04-15',
    monthlyRevenue: 32000, province: '广东省', city: '深圳市', district: '龙华区', address: '民治大道188号',
    networkStatus: 'approved', alipayAuthStatus: 'verified', wechatAuthStatus: 'verified',
    settlementType: 'D0', stores: [
      { id: 's-0601', name: '风味烧烤龙华店', industry: '餐饮小吃', address: '民治大道188号', phone: '13900004101', photos: [], merchantId: 'M-20260415-00001', status: 'operating', createdAt: '2026-04-15', deviceIds: [], dailyVoiceCount: 145, qrScanCount: 55, businessStart: '17:00', businessEnd: '03:00' },
    ],
  },
  {
    id: 'M-20260701-00001', name: '鲜果汇龙华分店', industry: '生鲜水果',
    contactPerson: '黄姐', contactPhone: '13900004102', status: 'active',
    serviceProviderId: 'sp-001', creatorId: 'tm-006', creatorName: '赵阳', activatedAt: '2026-07-05', createdAt: '2026-07-01',
    monthlyRevenue: 16000, province: '广东省', city: '深圳市', district: '龙华区', address: '清湖路50号',
    networkStatus: 'not_started', alipayAuthStatus: 'unverified', wechatAuthStatus: 'unverified',
    stores: [
      { id: 's-0602', name: '鲜果汇清湖店', industry: '生鲜水果', address: '清湖路50号', phone: '13900004102', photos: [], merchantId: 'M-20260701-00001', status: 'operating', createdAt: '2026-07-01', deviceIds: [], dailyVoiceCount: 78, qrScanCount: 22, businessStart: '07:00', businessEnd: '22:00' },
    ],
  },
  // ====== tm-008 周杰（业务员，sp-001）=====
  {
    id: 'M-20260515-00001', name: '智慧咖啡馆', industry: '茶饮烘焙',
    contactPerson: '孙经理', contactPhone: '13900005101', status: 'active',
    serviceProviderId: 'sp-001', creatorId: 'tm-008', creatorName: '周杰', activatedAt: '2026-07-03', createdAt: '2026-05-15',
    monthlyRevenue: 25000, province: '广东省', city: '广州市', district: '越秀区', address: '北京路88号',
    networkStatus: 'approved', alipayAuthStatus: 'verified', wechatAuthStatus: 'verified',
    settlementType: 'T1', stores: [
      { id: 's-0801', name: '智慧咖啡北京路店', industry: '茶饮烘焙', address: '北京路88号', phone: '13900005101', photos: [], merchantId: 'M-20260515-00001', status: 'operating', createdAt: '2026-05-15', deviceIds: [], dailyVoiceCount: 185, qrScanCount: 60, businessStart: '08:00', businessEnd: '23:00' },
    ],
  },
  {
    id: 'M-20260615-00001', name: '悦读时光书吧', industry: '其他',
    contactPerson: '郑老师', contactPhone: '13900005102', status: 'active',
    serviceProviderId: 'sp-001', creatorId: 'tm-008', creatorName: '周杰', activatedAt: '2026-07-04', createdAt: '2026-06-15',
    monthlyRevenue: 5500, province: '广东省', city: '深圳市', district: '南山区', address: '学府路12号',
    networkStatus: 'not_started', alipayAuthStatus: 'unverified', wechatAuthStatus: 'unverified',
    stores: [
      { id: 's-0802', name: '悦读书吧南山店', industry: '其他', address: '学府路12号', phone: '13900005102', photos: [], merchantId: 'M-20260615-00001', status: 'operating', createdAt: '2026-06-15', deviceIds: [], dailyVoiceCount: 15, qrScanCount: 5, businessStart: '09:00', businessEnd: '21:00' },
    ],
  },
  // ====== tm-011 张建国 operator角色（sp-008，下级服务商）=====
  {
    id: 'M-20260701-00002', name: '鲜美来海鲜餐厅', industry: '餐饮小吃',
    contactPerson: '何老板', contactPhone: '13900006101', status: 'active',
    serviceProviderId: 'sp-008', creatorId: 'tm-011', creatorName: '张建国', activatedAt: '2026-07-03', createdAt: '2026-07-01',
    monthlyRevenue: 42000, province: '广东省', city: '深圳市', district: '福田区', address: '上步南路40号',
    networkStatus: 'approved', alipayAuthStatus: 'verified', wechatAuthStatus: 'verified',
    settlementType: 'D0', stores: [
      { id: 's-1101', name: '鲜美来福田店', industry: '其他', address: '上步南路40号', phone: '13900006101', photos: [], merchantId: 'M-20260701-00002', status: 'operating', createdAt: '2026-07-01', deviceIds: [], dailyVoiceCount: 230, qrScanCount: 72, businessStart: '11:00', businessEnd: '01:00' },
    ],
  },
  {
    id: 'M-20260703-00001', name: '老街烧烤店', industry: '餐饮小吃',
    contactPerson: '杨哥', contactPhone: '13900006102', status: 'active',
    serviceProviderId: 'sp-008', creatorId: 'tm-011', creatorName: '张建国', activatedAt: '2026-07-05', createdAt: '2026-07-03',
    monthlyRevenue: 18500, province: '广东省', city: '深圳市', district: '宝安区', address: '新安二路78号',
    networkStatus: 'not_started', alipayAuthStatus: 'unverified', wechatAuthStatus: 'unverified',
    stores: [
      { id: 's-1102', name: '老街烧烤宝安店', industry: '餐饮小吃', address: '新安二路78号', phone: '13900006102', photos: [], merchantId: 'M-20260703-00001', status: 'operating', createdAt: '2026-07-03', deviceIds: [], dailyVoiceCount: 105, qrScanCount: 38, businessStart: '17:00', businessEnd: '03:00' },
    ],
  },
  // ====== tm-012 张建国 finance角色（sp-009，下级服务商）=====
  {
    id: 'M-20260704-00001', name: '阳光健身俱乐部', industry: '其他',
    contactPerson: '潘教练', contactPhone: '13900007101', status: 'active',
    serviceProviderId: 'sp-009', creatorId: 'tm-012', creatorName: '张建国', activatedAt: '2026-07-06', createdAt: '2026-07-04',
    monthlyRevenue: 35000, province: '广东省', city: '深圳市', district: '南山区', address: '桃园路66号',
    networkStatus: 'approved', alipayAuthStatus: 'verified', wechatAuthStatus: 'verified',
    settlementType: 'T1', stores: [
      { id: 's-1201', name: '阳光健身南山店', industry: '美业养生', address: '桃园路66号', phone: '13900007101', photos: [], merchantId: 'M-20260704-00001', status: 'operating', createdAt: '2026-07-04', deviceIds: [], dailyVoiceCount: 90, qrScanCount: 20, businessStart: '07:00', businessEnd: '22:00' },
    ],
  },
  {
    id: 'M-20260705-00001', name: '粤港茶餐厅', industry: '餐饮小吃',
    contactPerson: '李经理', contactPhone: '13900007102', status: 'active',
    serviceProviderId: 'sp-009', creatorId: 'tm-012', creatorName: '张建国', activatedAt: '2026-07-07', createdAt: '2026-07-05',
    monthlyRevenue: 28000, province: '广东省', city: '广州市', district: '番禺区', address: '市桥街100号',
    networkStatus: 'not_started', alipayAuthStatus: 'unverified', wechatAuthStatus: 'unverified',
    stores: [
      { id: 's-1202', name: '粤港茶餐厅番禺店', industry: '餐饮小吃', address: '市桥街100号', phone: '13900007102', photos: [], merchantId: 'M-20260705-00001', status: 'operating', createdAt: '2026-07-05', deviceIds: [], dailyVoiceCount: 112, qrScanCount: 35, businessStart: '07:00', businessEnd: '22:00' },
    ],
  },
];

// ==================== AI 订阅订单 ====================
export const mockSubscriptionOrders: SubscriptionOrder[] = [
  {
    id: 'SO-20260115-00001', orderNo: 'SO-20260115-00001',
    merchantId: 'M-20260115-00001', merchantName: '鲜果汇水果店',
    orderType: 'new', subscriptionPeriod: '3m',
    amount: 900, startDate: '2026-01-15', endDate: '2026-07-10', status: 'active', creatorId: 'tm-001', createdAt: '2026-01-15T10:00:00Z',
  },
  {
    id: 'SO-20260115-00002', orderNo: 'SO-20260115-00002',
    merchantId: 'M-20260115-00002', merchantName: '每日鲜生鲜超市',
    orderType: 'renewal', subscriptionPeriod: '1y',
    amount: 3200, startDate: '2026-02-01', endDate: '2026-07-28', status: 'active', creatorId: 'tm-002', createdAt: '2026-02-01T09:30:00Z',
  },
  {
    id: 'SO-20260210-00001', orderNo: 'SO-20260210-00001',
    merchantId: 'M-20260115-00003', merchantName: '美味源小吃店',
    orderType: 'new', subscriptionPeriod: '6m',
    amount: 1500, startDate: '2026-02-10', endDate: '2026-08-05', status: 'active', creatorId: 'tm-002', createdAt: '2026-02-10T11:00:00Z',
  },
  {
    id: 'SO-20260301-00001', orderNo: 'SO-20260301-00001',
    merchantId: 'M-20260115-00004', merchantName: '茶语时光烘焙坊',
    orderType: 'new', subscriptionPeriod: '1m',
    amount: 350, startDate: '2026-03-01', endDate: '2026-06-28', status: 'expired', creatorId: 'tm-003', createdAt: '2026-03-01T10:00:00Z',
  },
  {
    id: 'SO-20260415-00001', orderNo: 'SO-20260415-00001',
    merchantId: 'M-20260115-00005', merchantName: '优品便利店',
    orderType: 'renewal', subscriptionPeriod: '1y',
    amount: 3000, startDate: '2026-04-15', endDate: '2027-04-15', status: 'active', creatorId: 'tm-001', createdAt: '2026-04-15T14:00:00Z',
  },
  // ====== 今日/本月新增订阅（作业概览演示用） ======
  {
    id: 'SO-20260705-00001', orderNo: 'SO-20260705-00001',
    merchantId: 'M-20260115-00001', merchantName: '鲜果汇南山分店',
    orderType: 'new', subscriptionPeriod: '3m',
    amount: 900, startDate: '2026-07-05', endDate: '2026-10-05', status: 'active', creatorId: 'tm-001', createdAt: '2026-07-05T10:00:00Z',
  },
  {
    id: 'SO-20260705-00002', orderNo: 'SO-20260705-00002',
    merchantId: 'M-20260703-00001', merchantName: '老街烧烤店',
    orderType: 'new', subscriptionPeriod: '6m',
    amount: 1500, startDate: '2026-07-05', endDate: '2027-01-05', status: 'active', creatorId: 'tm-004', createdAt: '2026-07-05T11:30:00Z',
  },
  {
    id: 'SO-20260703-00001', orderNo: 'SO-20260703-00001',
    merchantId: 'M-20260701-00002', merchantName: '鲜美来海鲜餐厅',
    orderType: 'new', subscriptionPeriod: '1y',
    amount: 3200, startDate: '2026-07-03', endDate: '2027-07-03', status: 'active', creatorId: 'tm-001', createdAt: '2026-07-03T09:00:00Z',
  },
  {
    id: 'SO-20260705-00003', orderNo: 'SO-20260705-00003',
    merchantId: 'M-20260515-00001', merchantName: '智慧咖啡馆',
    orderType: 'new', subscriptionPeriod: '3m',
    amount: 900, startDate: '2026-07-05', endDate: '2026-10-05', status: 'active', creatorId: 'tm-008', createdAt: '2026-07-05T14:00:00Z',
  },
  // ====== 补充 tm-001 演示订阅数据 ======
  {
    id: 'SO-20260705-00004', orderNo: 'SO-20260705-00004',
    merchantId: 'M-20260705-00001', merchantName: '粤港茶餐厅',
    orderType: 'new', subscriptionPeriod: '1y',
    amount: 3200, startDate: '2026-07-05', endDate: '2027-07-05', status: 'active', creatorId: 'tm-001', createdAt: '2026-07-05T16:00:00Z',
  },
  {
    id: 'SO-20260705-00005', orderNo: 'SO-20260705-00005',
    merchantId: 'M-20260704-00001', merchantName: '阳光健身俱乐部',
    orderType: 'new', subscriptionPeriod: '6m',
    amount: 1500, startDate: '2026-07-05', endDate: '2027-01-05', status: 'active', creatorId: 'tm-001', createdAt: '2026-07-05T16:30:00Z',
  },
];

// ==================== 跟进记录 ====================
export const mockFollowUpRecords: FollowUpRecord[] = [
  {
    id: 'fu-001', merchantId: 'M-20260115-00001', staffId: 'tm-002',
    followType: 'renewal', content: '电话联系，老板在考虑续费',
    result: 'pending', nextFollowAt: '2026-07-05T10:00:00Z',
    createdAt: '2026-06-25T14:30:00Z',
  },
  {
    id: 'fu-002', merchantId: 'M-20260115-00001', staffId: 'tm-002',
    followType: 'renewal', content: '第二次跟进，已发送报价单',
    result: 'contacted', nextFollowAt: '2026-07-02T10:00:00Z',
    createdAt: '2026-06-20T10:00:00Z',
  },
  {
    id: 'fu-003', merchantId: 'M-20260115-00004', staffId: 'tm-003',
    followType: 'renewal', content: '到期提醒，商户表示暂时不需要续费',
    result: 'refused',
    createdAt: '2026-06-28T16:00:00Z',
  },
  {
    id: 'fu-004', merchantId: 'M-20260115-00002', staffId: 'tm-001',
    followType: 'renewal', content: '已确认续费意向，准备走审批',
    result: 'agreed', nextFollowAt: '2026-07-01T09:00:00Z',
    createdAt: '2026-06-27T11:00:00Z',
  },
];

// ==================== 商户成员账号 ====================
export const mockMerchantMemberAccounts: MerchantMemberAccount[] = [
  { id: 'mma-001', merchantId: 'M-20260115-00001', phone: '13900001001', password: 'merchant123', createdAt: '2026-05-15T10:00:00Z' },
];

// ==================== 业务订单 ====================
export const mockBusinessOrders: BusinessOrder[] = [
  { id: 'bo-001', orderNo: 'XZ20260625001', type: 'device_sale', merchantName: '鲜果汇水果店(南山店)', amount: 299, status: 'paid', createdAt: '2026-06-25' },
  { id: 'bo-002', orderNo: 'XZ20260624001', type: 'device_sale', merchantName: '每日鲜生鲜超市', amount: 299, status: 'paid', createdAt: '2026-06-24' },
  { id: 'bo-003', orderNo: 'XZ20260623001', type: 'incentive', merchantName: '鲜果汇水果店(南山店)', amount: 100, status: 'approved', createdAt: '2026-06-23' },
  { id: 'bo-004', orderNo: 'XZ20260622001', type: 'device_sale', merchantName: '优品便利店', amount: 299, status: 'paid', createdAt: '2026-06-22' },
  { id: 'bo-005', orderNo: 'XZ20260621001', type: 'incentive', merchantName: '每日鲜生鲜超市', amount: 100, status: 'paid', createdAt: '2026-06-21' },
  { id: 'bo-006', orderNo: 'XZ20260620001', type: 'device_sale', merchantName: '四季鲜果园', amount: 299, status: 'paid', createdAt: '2026-06-20' },
  { id: 'bo-007', orderNo: 'XZ20260619001', type: 'incentive', merchantName: '美味源小吃店', amount: 100, status: 'pending', createdAt: '2026-06-19' },
  { id: 'bo-008', orderNo: 'XZ20260618001', type: 'device_sale', merchantName: '老味道快餐店', amount: 299, status: 'paid', createdAt: '2026-06-18' },
];

// 设备采购订单
export const mockDevicePurchaseOrders = [
  { id: 'PO-20260601001', orderNo: 'PO-20260601001', source: 'external', model: 'XZ-001S', quantity: 100, amount: 19900, status: 'completed', createdAt: '2026-06-01' },
  { id: 'PO-20260615001', orderNo: 'PO-20260615001', source: 'own', model: 'XZ-001', quantity: 50, amount: 9950, status: 'pending', createdAt: '2026-06-15' },
  { id: 'PO-20260620001', orderNo: 'PO-20260620001', source: 'external', model: 'XZ-001S', quantity: 200, amount: 39800, status: 'completed', createdAt: '2026-06-20' },
];

// ==================== 激励记录 ====================
export const mockIncentives: IncentiveRecord[] = [
  { id: 'inc-001', type: 'first_activation', merchantName: '鲜果汇水果店(南山店)', amount: 100, status: 'paid', createdAt: '2026-06-10', paidAt: '2026-06-15' },
  { id: 'inc-002', type: 'first_activation', merchantName: '每日鲜生鲜超市', amount: 100, status: 'paid', createdAt: '2026-06-12', paidAt: '2026-06-15' },
  { id: 'inc-003', type: 'first_activation', merchantName: '美味源小吃店', amount: 100, status: 'paid', createdAt: '2026-06-14', paidAt: '2026-06-20' },
  { id: 'inc-004', type: 'tier_award', merchantName: '鲜果汇水果店(南山店)', amount: 50, status: 'paid', createdAt: '2026-06-15', paidAt: '2026-06-20' },
  { id: 'inc-005', type: 'first_activation', merchantName: '茶语时光烘焙坊', amount: 100, status: 'paid', createdAt: '2026-06-16', paidAt: '2026-06-20' },
  { id: 'inc-006', type: 'first_activation', merchantName: '优品便利店', amount: 100, status: 'pending', createdAt: '2026-06-22', paidAt: null },
  { id: 'inc-007', type: 'tier_award', merchantName: '每日鲜生鲜超市', amount: 50, status: 'pending', createdAt: '2026-06-23', paidAt: null },
  { id: 'inc-008', type: 'first_activation', merchantName: '乐享茶饮店', amount: 100, status: 'pending', createdAt: '2026-06-24', paidAt: null },
];

// ==================== 营收数据 ====================
export const mockRevenueData: RevenueData[] = [
  { month: '1月', hardwareRevenue: 45000, incentiveRevenue: 8000, aiSubscriptionRevenue: 5000, totalRevenue: 58000 },
  { month: '2月', hardwareRevenue: 68000, incentiveRevenue: 12000, aiSubscriptionRevenue: 8000, totalRevenue: 88000 },
  { month: '3月', hardwareRevenue: 92000, incentiveRevenue: 18000, aiSubscriptionRevenue: 12000, totalRevenue: 122000 },
  { month: '4月', hardwareRevenue: 115000, incentiveRevenue: 22000, aiSubscriptionRevenue: 15000, totalRevenue: 152000 },
  { month: '5月', hardwareRevenue: 148000, incentiveRevenue: 28000, aiSubscriptionRevenue: 20000, totalRevenue: 196000 },
  { month: '6月', hardwareRevenue: 185000, incentiveRevenue: 35000, aiSubscriptionRevenue: 28000, totalRevenue: 248000 },
];

// ==================== 对账记录 ====================
export const mockSettlements: SettlementRecord[] = [
  { id: 'stl-001', period: '2026-06', hardwareRevenue: 185000, incentiveRevenue: 35000, totalAmount: 220000, status: 'pending', settledAt: null, createdAt: '2026-07-01' },
  { id: 'stl-002', period: '2026-05', hardwareRevenue: 148000, incentiveRevenue: 28000, totalAmount: 176000, status: 'settled', settledAt: '2026-06-05', createdAt: '2026-06-01' },
  { id: 'stl-003', period: '2026-04', hardwareRevenue: 115000, incentiveRevenue: 22000, totalAmount: 137000, status: 'settled', settledAt: '2026-05-05', createdAt: '2026-05-01' },
  { id: 'stl-004', period: '2026-03', hardwareRevenue: 92000, incentiveRevenue: 18000, totalAmount: 110000, status: 'settled', settledAt: '2026-04-05', createdAt: '2026-04-01' },
];

// ==================== 设备趋势 ====================
export const mockDeviceTrend = [
  { date: '06-20', value: 8 },
  { date: '06-21', value: 8 },
  { date: '06-22', value: 9 },
  { date: '06-23', value: 9 },
  { date: '06-24', value: 10 },
  { date: '06-25', value: 11 },
  { date: '06-26', value: 12 },
];

export const mockMerchantTrend = [
  { date: '06-20', value: 8 },
  { date: '06-21', value: 9 },
  { date: '06-22', value: 9 },
  { date: '06-23', value: 10 },
  { date: '06-24', value: 10 },
  { date: '06-25', value: 11 },
  { date: '06-26', value: 12 },
];

export const mockRevenueTrend = [
  { date: '06-20', value: 32000 },
  { date: '06-21', value: 28000 },
  { date: '06-22', value: 45000 },
  { date: '06-23', value: 38000 },
  { date: '06-24', value: 52000 },
  { date: '06-25', value: 41000 },
  { date: '06-26', value: 35000 },
];

// ==================== 工作台概览数据 ====================
export const mockDashboardOverview: DashboardOverview = {
  business: {
    totalMerchants: 124,
    activeMerchants: 98,
    totalDevices: 156,
    onlineDevices: 132,
  },
  revenue: {
    total: 876500,
    hardwareProfit: 465000,
    aiSubscription: 218000,
    incentiveRebate: 193500,
  },
  device: {
    activated: 142,
    trialToPaidRate: 78.5,
    renewalRate: 92.3,
    afterSalesRate: 4.2,
  },
};

export const mockQuickActions: QuickAction[] = [
  { id: 'qa-001', label: '新增设备绑定', description: '将新设备绑定到商户门店', icon: 'Smartphone', color: 'blue', route: '/devices' },
  { id: 'qa-002', label: '创建商户账号', description: '为新签约商户开通管理账号', icon: 'Store', color: 'green', route: '/merchants' },
  { id: 'qa-003', label: '查看激励进度', description: '了解铺设激励返点与发放状态', icon: 'TrendingUp', color: 'orange', route: '/business' },
  { id: 'qa-004', label: '发起售后工单', description: '提交设备故障或退换货申请', icon: 'Wrench', color: 'red', route: '/devices' },
  { id: 'qa-006', label: '邀请下级服务商', description: '生成邀请链接拓展渠道网络', icon: 'Users', color: 'indigo', route: '/team', visible: (user) => user.serviceProviderLevel <= 2 },
];

export const mockTodoItems: TodoItem[] = [
  { id: 'todo-001', title: '待审核激励申请', count: 3, priority: 'high', route: '/business' },
  { id: 'todo-002', title: '待处理售后工单', count: 2, priority: 'high', route: '/devices' },
  { id: 'todo-003', title: '待签约商户', count: 5, priority: 'medium', route: '/merchants' },
  { id: 'todo-005', title: '本月生日商户回访', count: 8, priority: 'low', route: '/merchants' },
];

// ==================== 角色权限 ====================
export const mockPermissions: Permission[] = [
  // 工作台
  { id: 'perm-001', code: 'dashboard:view', name: '查看工作台', module: '工作台', type: 'function' },
  // 设备管理
  { id: 'perm-002', code: 'device:view', name: '查看设备列表', module: '设备管理', type: 'function' },
  { id: 'perm-003', code: 'device:bind', name: '新增设备绑定', module: '设备管理', type: 'function' },
  { id: 'perm-004', code: 'device:edit', name: '编辑设备信息', module: '设备管理', type: 'function' },
  { id: 'perm-005', code: 'device:unbind', name: '解绑设备', module: '设备管理', type: 'function' },
  // 商户管理
  { id: 'perm-006', code: 'merchant:view', name: '查看商户列表', module: '商户管理', type: 'function' },
  { id: 'perm-007', code: 'merchant:create', name: '新增商户', module: '商户管理', type: 'function' },
  { id: 'perm-008', code: 'merchant:edit', name: '编辑商户信息', module: '商户管理', type: 'function' },
  { id: 'perm-009', code: 'merchant:close', name: '关停商户', module: '商户管理', type: 'function' },
  { id: 'perm-010', code: 'merchant:detail', name: '查看商户详情', module: '商户管理', type: 'function' },
  { id: 'perm-011', code: 'store:create', name: '新增门店', module: '商户管理', type: 'function' },
  { id: 'perm-012', code: 'store:edit', name: '编辑门店信息', module: '商户管理', type: 'function' },
  { id: 'perm-013', code: 'store:close', name: '关停门店', module: '商户管理', type: 'function' },
  // 业务中心
  { id: 'perm-014', code: 'business:view', name: '查看业务中心', module: '业务中心', type: 'function' },
  // 下级服务商
  { id: 'perm-015', code: 'sub_provider:view', name: '查看下级服务商', module: '下级服务商', type: 'function' },
  { id: 'perm-016', code: 'sub_provider:create', name: '新增下级服务商', module: '下级服务商', type: 'function' },
  { id: 'perm-017', code: 'sub_provider:detail', name: '查看服务商详情', module: '下级服务商', type: 'function' },
  { id: 'perm-030', code: 'sub_provider:approve', name: '审批下级服务商', module: '下级服务商', type: 'function' },
  // 审批中心
  { id: 'perm-042', code: 'approval:view', name: '查看审批中心', module: '审批中心', type: 'function' },
  // 人员账号
  { id: 'perm-018', code: 'team:view', name: '查看人员账号', module: '人员账号', type: 'function' },
  { id: 'perm-019', code: 'team:create', name: '新增人员账号', module: '人员账号', type: 'function' },
  { id: 'perm-020', code: 'team:edit', name: '编辑人员账号', module: '人员账号', type: 'function' },
  { id: 'perm-021', code: 'team:close', name: '关停人员账号', module: '人员账号', type: 'function' },
  { id: 'perm-022', code: 'team:detail', name: '查看人员详情', module: '人员账号', type: 'function' },
  // 角色权限
  { id: 'perm-024', code: 'role:view', name: '查看角色权限', module: '角色权限', type: 'function' },
  { id: 'perm-025', code: 'role:create', name: '新增角色', module: '角色权限', type: 'function' },
  { id: 'perm-026', code: 'role:edit', name: '编辑角色', module: '角色权限', type: 'function' },
  // 日志管理
  { id: 'perm-027', code: 'log:view', name: '查看自己的登录日志', module: '日志管理', type: 'function' },
  { id: 'perm-028', code: 'log:view_all', name: '查看全部登录日志', module: '日志管理', type: 'function' },
  // 财务结算
  { id: 'perm-029', code: 'finance:view', name: '查看财务结算', module: '财务结算', type: 'function' },
  { id: 'perm-041', code: 'finance:invoice', name: '管理发票', module: '财务结算', type: 'function' },
  // 对账中心
  { id: 'perm-031', code: 'reconciliation:view', name: '查看对账中心', module: '对账中心', type: 'function' },
  // 消息中心
  { id: 'perm-032', code: 'message:view', name: '查看消息中心', module: '消息中心', type: 'function' },
  // 培训学院
  { id: 'perm-033', code: 'training:view', name: '查看培训学院', module: '培训学院', type: 'function' },
  // 联系客服
  { id: 'perm-034', code: 'customer_service:view', name: '联系客服', module: '联系客服', type: 'function' },
  // 下载商户端 App
  { id: 'perm-035', code: 'download_merchant_app:view', name: '下载商户端 App', module: '下载商户端 App', type: 'function' },
  // 数据权限
  { id: 'perm-036', code: 'data:all', name: '全部数据', module: '数据权限', type: 'data' },
  { id: 'perm-037', code: 'data:current_provider', name: '本级服务商数据', module: '数据权限', type: 'data' },
  { id: 'perm-038', code: 'data:own', name: '个人数据', module: '数据权限', type: 'data' },
];

export const allPermissionCodes = mockPermissions.map(p => p.code);
export const functionPermissionCodes = mockPermissions.filter(p => p.type === 'function').map(p => p.code);
export const dataPermissionCodes = mockPermissions.filter(p => p.type === 'data').map(p => p.code);

export const mockRoles: Role[] = [
  {
    id: 'role-001',
    code: 'super_admin',
    name: '超级管理员',
    remark: '系统预置，拥有全部权限',
    permissions: functionPermissionCodes,
    dataPermissions: ['data:all', 'data:current_provider', 'data:own'],
    serviceProviderId: 'sp-001',
    isSystem: true,
    createdAt: '2026-01-01T00:00:00Z',
    workbenchModules: { earning: true, business: true, essential: true, todo: true, message: true, quick: true, performance: true },
    dataModules: ['payment_analysis', 'ai_analysis', 'earning_data', 'business_data', 'device_data', 'merchant_data'],
    subProviderDataScope: 'all',
  },
  {
    id: 'role-002',
    code: 'operator',
    name: '业务员',
    remark: '系统预置，负责日常展业',
    permissions: [
      'dashboard:view', 'device:view', 'device:bind', 'device:edit',
      'merchant:view', 'merchant:create', 'merchant:edit', 'merchant:detail',
      'store:create', 'store:edit', 'business:view',
      'message:view', 'training:view', 'customer_service:view', 'download_merchant_app:view',
    ],
    dataPermissions: ['data:current_provider', 'data:own'],
    serviceProviderId: 'sp-001',
    isSystem: true,
    createdAt: '2026-01-01T00:00:00Z',
    workbenchModules: { earning: false, business: true, essential: true, todo: true, message: true, quick: true, performance: false },
    dataModules: ['payment_analysis', 'device_data', 'merchant_data'],
    subProviderDataScope: 'none',
  },
  {
    id: 'role-003',
    code: 'finance',
    name: '财务',
    remark: '系统预置，负责财务结算与对账',
    permissions: [
      'dashboard:view', 'business:view',
      'finance:view', 'finance:invoice', 'reconciliation:view',
      'message:view', 'training:view', 'customer_service:view', 'download_merchant_app:view',
    ],
    dataPermissions: ['data:current_provider'],
    serviceProviderId: 'sp-001',
    isSystem: true,
    createdAt: '2026-01-01T00:00:00Z',
    workbenchModules: { earning: true, business: true, essential: true, todo: false, message: true, quick: true, performance: false },
    dataModules: ['payment_analysis', 'earning_data', 'business_data'],
    subProviderDataScope: 'all',
  },
];

// ==================== 审批中心 - 采购审批 Mock ====================
export interface ProcurementApproval {
  id: string
  title: string
  description: string
  applicant: string
  applicantPhone: string
  amount: number
  priority: 'high' | 'medium' | 'low'
  spId: string
  spName: string
  detail: {
    productName: string
    model: string
    quantity: number
    unitPrice: number
    totalAmount: number
    reason: string
  }
  createdAt: string
}

export const mockProcurementApprovals: ProcurementApproval[] = [
  {
    id: 'proc-001',
    title: '广州汇通科技 — 采购申请',
    description: '申请采购 AI 音响 XZ-001S × 50 台',
    applicant: '李伟强',
    applicantPhone: '13900002001',
    amount: 149500,
    priority: 'high',
    spId: 'sp-003',
    spName: '广州汇通科技',
    detail: {
      productName: 'AI 音响',
      model: 'XZ-001S',
      quantity: 50,
      unitPrice: 2990,
      totalAmount: 149500,
      reason: '拓展线下门店 AI 语音服务，需采购硬件设备 50 台用于首批部署',
    },
    createdAt: '2026-07-03',
  },
  {
    id: 'proc-002',
    title: '深圳领航网络 — 采购申请',
    description: '申请采购 AI 音响 XZ-001 × 30 台',
    applicant: '陈志远',
    applicantPhone: '13900003001',
    amount: 89700,
    priority: 'medium',
    spId: 'sp-004',
    spName: '深圳领航网络',
    detail: {
      productName: 'AI 音响',
      model: 'XZ-001',
      quantity: 30,
      unitPrice: 2990,
      totalAmount: 89700,
      reason: '新签约 8 家餐饮商户，需配套 AI 音响设备',
    },
    createdAt: '2026-07-04',
  },
]

// ==================== 工作台交易流水 ====================
export const mockTransactions: Transaction[] = [
  // 今日（2026-07-08）交易
  { id: 'txn-001', merchantId: 'M-20260115-00001', merchantName: '鲜果汇水果店', storeId: 's-0101', storeName: '鲜果汇科技园店', amount: 385000, count: 42, serviceProviderId: 'sp-001', creatorId: 'tm-001', createdAt: '2026-07-08' },
  { id: 'txn-002', merchantId: 'M-20260115-00002', merchantName: '每日鲜生鲜超市', storeId: 's-0102', storeName: '每日鲜天河店', amount: 512000, count: 68, serviceProviderId: 'sp-001', creatorId: 'tm-001', createdAt: '2026-07-08' },
  { id: 'txn-003', merchantId: 'M-20260201-00001', merchantName: '美味源小吃店', storeId: 's-0103', storeName: '美味源宝安店', amount: 186000, count: 35, serviceProviderId: 'sp-001', creatorId: 'tm-001', createdAt: '2026-07-08' },
  { id: 'txn-004', merchantId: 'M-20260301-00001', merchantName: '茶语时光烘焙坊', storeId: 's-0301', storeName: '茶语时光华强北店', amount: 225000, count: 48, serviceProviderId: 'sp-001', creatorId: 'tm-003', createdAt: '2026-07-08' },
  { id: 'txn-005', merchantId: 'M-20260415-00001', merchantName: '风味烧烤城', storeId: 's-0601', storeName: '风味烧烤龙华店', amount: 398000, count: 55, serviceProviderId: 'sp-001', creatorId: 'tm-006', createdAt: '2026-07-08' },
  // 昨日交易
  { id: 'txn-006', merchantId: 'M-20260115-00001', merchantName: '鲜果汇水果店', storeId: 's-0101', storeName: '鲜果汇科技园店', amount: 350000, count: 38, serviceProviderId: 'sp-001', creatorId: 'tm-001', createdAt: '2026-07-07' },
  { id: 'txn-007', merchantId: 'M-20260115-00002', merchantName: '每日鲜生鲜超市', storeId: 's-0102', storeName: '每日鲜天河店', amount: 480000, count: 62, serviceProviderId: 'sp-001', creatorId: 'tm-001', createdAt: '2026-07-07' },
  { id: 'txn-008', merchantId: 'M-20260501-00001', merchantName: '好味来砂锅粥', storeId: 's-0303', storeName: '好味来龙岗店', amount: 275000, count: 40, serviceProviderId: 'sp-001', creatorId: 'tm-003', createdAt: '2026-07-07' },
  { id: 'txn-009', merchantId: 'M-20260315-00001', merchantName: '丽人美发沙龙', storeId: 's-0401', storeName: '丽人美发罗湖店', amount: 162000, count: 22, serviceProviderId: 'sp-001', creatorId: 'tm-004', createdAt: '2026-07-07' },
  // 本月早期交易
  { id: 'txn-010', merchantId: 'M-20260515-00001', merchantName: '智慧咖啡馆', storeId: 's-0801', storeName: '智慧咖啡北京路店', amount: 310000, count: 52, serviceProviderId: 'sp-001', creatorId: 'tm-008', createdAt: '2026-07-05' },
  { id: 'txn-011', merchantId: 'M-20260401-00001', merchantName: '乐享便利店', storeId: 's-0302', storeName: '乐享便利店南城店', amount: 95000, count: 28, serviceProviderId: 'sp-001', creatorId: 'tm-003', createdAt: '2026-07-03' },
  { id: 'txn-012', merchantId: 'M-20260601-00001', merchantName: '潮人服装店', storeId: 's-0402', storeName: '潮人服装海岸城店', amount: 128000, count: 18, serviceProviderId: 'sp-001', creatorId: 'tm-004', createdAt: '2026-07-02' },
  { id: 'txn-013', merchantId: 'M-20260415-00001', merchantName: '风味烧烤城', storeId: 's-0601', storeName: '风味烧烤龙华店', amount: 420000, count: 58, serviceProviderId: 'sp-001', creatorId: 'tm-006', createdAt: '2026-07-01' },
  { id: 'txn-014', merchantId: 'M-20260115-00001', merchantName: '鲜果汇水果店', storeId: 's-0101', storeName: '鲜果汇科技园店', amount: 320000, count: 36, serviceProviderId: 'sp-001', creatorId: 'tm-001', createdAt: '2026-07-01' },
  { id: 'txn-015', merchantId: 'M-20260115-00002', merchantName: '每日鲜生鲜超市', storeId: 's-0102', storeName: '每日鲜天河店', amount: 450000, count: 60, serviceProviderId: 'sp-001', creatorId: 'tm-001', createdAt: '2026-07-01' },
];

// ==================== 工作台待办事项 ====================
export const mockTodos: Todo[] = [
  {
    id: 'todo-001', type: 'merchant_reject', title: '商户入网驳回待处理',
    description: '商户「兴旺生鲜批发」提交的入网资料被风控驳回，原因：营业执照照片不清晰，需重新上传。',
    status: 'pending', priority: 'high',
    merchantId: 'M-20260115-00011', merchantName: '兴旺生鲜批发',
    dueDate: '2026-07-02', serviceProviderId: 'sp-001', assigneeId: 'tm-001', createdAt: '2026-06-30T10:00:00Z',
  },
  {
    id: 'todo-002', type: 'merchant_reject', title: '商户入网驳回待处理',
    description: '商户「精品便利店」入网申请被驳回，原因：法人身份证已过期。',
    status: 'pending', priority: 'medium',
    merchantId: 'M-20260120-00001', merchantName: '精品便利店',
    dueDate: '2026-07-03', serviceProviderId: 'sp-001', assigneeId: 'tm-001', createdAt: '2026-06-29T14:00:00Z',
  },
  {
    id: 'todo-003', type: 'risk_control', title: '风控违规工单待处理',
    description: '商户「每日鲜生鲜超市」触发交易风控规则（单笔交易金额超限），请核实交易真实性。',
    status: 'pending', priority: 'high',
    merchantId: 'M-20260115-00002', merchantName: '每日鲜生鲜超市',
    dueDate: '2026-07-01', serviceProviderId: 'sp-001', assigneeId: 'tm-002', createdAt: '2026-07-01T09:00:00Z',
  },
  {
    id: 'todo-004', type: 'device_repair', title: '设备售后维修待处理',
    description: '商户「美味源小吃店」反馈设备 SN: XZ20260601003 无法联网，需安排售后检测。',
    status: 'pending', priority: 'medium',
    merchantId: 'M-20260115-00003', merchantName: '美味源小吃店',
    deviceId: 'dev-003', deviceSn: 'XZ20260601003',
    dueDate: '2026-07-05', serviceProviderId: 'sp-001', assigneeId: 'tm-003', createdAt: '2026-06-28T11:00:00Z',
  },
  {
    id: 'todo-005', type: 'device_repair', title: '设备售后维修待处理',
    description: '商户「茶语时光烘焙坊」反馈设备播报声音小，申请更换喇叭。',
    status: 'pending', priority: 'low',
    merchantId: 'M-20260115-00004', merchantName: '茶语时光烘焙坊',
    deviceId: 'dev-004', deviceSn: 'XZ20260601004',
    dueDate: '2026-07-06', serviceProviderId: 'sp-001', assigneeId: 'tm-003', createdAt: '2026-06-27T16:00:00Z',
  },
  {
    id: 'todo-006', type: 'certificate_expire', title: '商户证件临期更新',
    description: '商户「老味道快餐店」食品经营许可证将于 7 天后到期，请提醒商户更新。',
    status: 'pending', priority: 'medium',
    merchantId: 'M-20260115-00007', merchantName: '老味道快餐店',
    dueDate: '2026-07-08', serviceProviderId: 'sp-001', assigneeId: 'tm-001', createdAt: '2026-06-25T10:00:00Z',
  },
  {
    id: 'todo-007', type: 'certificate_expire', title: '商户证件临期更新',
    description: '商户「优品便利店」营业执照将于 15 天后到期，请提醒商户更新。',
    status: 'pending', priority: 'low',
    merchantId: 'M-20260115-00005', merchantName: '优品便利店',
    dueDate: '2026-07-15', serviceProviderId: 'sp-001', assigneeId: 'tm-002', createdAt: '2026-06-24T10:00:00Z',
  },
  {
    id: 'todo-008', type: 'provider_audit', title: '下级服务商入驻待审批',
    description: '「广州汇通科技」提交入驻 L2 服务商申请，请核实企业资质。',
    status: 'pending', priority: 'high',
    serviceProviderId: 'sp-001', assigneeId: 'tm-001', route: '/app/sub-providers/sp-003', createdAt: '2026-07-01T10:00:00Z',
  },
  {
    id: 'todo-009', type: 'provider_audit', title: '下级服务商入驻待审批',
    description: '「佛山鼎丰网络」提交入驻 L2 服务商申请，请核实企业资质。',
    status: 'pending', priority: 'medium',
    serviceProviderId: 'sp-001', assigneeId: 'tm-001', route: '/app/sub-providers/sp-006', createdAt: '2026-07-02T09:00:00Z',
  },
];

// ==================== 工作台消息通知 ====================
export const mockMessages: Message[] = [
  {
    id: 'msg-001', type: 'feature', title: '新功能上线通知',
    summary: '商户管理新增「批量导入」功能，支持一次导入 500 家商户。',
    content: '尊敬的渠道合作伙伴，商户管理模块已上线「批量导入」功能。您可在商户列表页点击右上角「导入」按钮，下载模板后一次性导入最多 500 家商户信息，大幅提升建户效率。如有疑问，请联系区域运营经理。',
    isRead: false, serviceProviderId: 'sp-001', createdAt: '2026-07-01T10:00:00Z',
  },
  {
    id: 'msg-002', type: 'risk', title: '风控通知',
    summary: '商户「每日鲜生鲜超市」触发单日交易限额预警。',
    content: '商户「每日鲜生鲜超市」今日交易金额已接近单日限额 80%，请持续关注该商户交易情况，必要时引导商户提交大额交易说明材料。',
    isRead: false, serviceProviderId: 'sp-001', merchantId: 'M-20260115-00002', merchantName: '每日鲜生鲜超市',
    createdAt: '2026-06-30T18:00:00Z',
  },
  {
    id: 'msg-003', type: 'platform', title: '平台通知',
    summary: '7 月激励政策已更新，AI 订阅续费返点比例上调。',
    content: '各位渠道伙伴，7 月激励政策已发布：AI 服务订阅续费返点比例由 8% 上调至 10%，新签商户首单奖励保持不变。活动有效期：2026-07-01 至 2026-07-31。',
    isRead: true, serviceProviderId: 'sp-001', createdAt: '2026-06-29T09:00:00Z',
  },
  {
    id: 'msg-004', type: 'ai_expire', title: '商户 AI 服务套餐到期前通知',
    summary: '商户「茶语时光烘焙坊」AI 服务套餐将于 3 天后到期。',
    content: '商户「茶语时光烘焙坊」购买的 AI 服务月套餐将于 2026-07-04 到期，建议尽快联系商户完成续费，避免影响设备语音播报服务。',
    isRead: false, serviceProviderId: 'sp-001', merchantId: 'M-20260115-00004', merchantName: '茶语时光烘焙坊',
    createdAt: '2026-07-01T08:00:00Z',
  },
  {
    id: 'msg-005', type: 'ai_expire', title: '商户 AI 服务套餐到期前通知',
    summary: '商户「每日鲜生鲜超市」AI 服务套餐将于 7 天后到期。',
    content: '商户「每日鲜生鲜超市」购买的 AI 服务年套餐将于 2026-07-08 到期，请及时跟进续费。',
    isRead: true, serviceProviderId: 'sp-001', merchantId: 'M-20260115-00002', merchantName: '每日鲜生鲜超市',
    createdAt: '2026-06-30T08:00:00Z',
  },
];

// ==================== 工作台收益记录 ====================
export const mockEarnings: Earning[] = [
  // 今日交易分佣（按交易笔数 × 固定佣金计算）
  { id: 'earn-001', type: 'transaction_commission', amount: 1860000, merchantId: 'M-20260115-00001', merchantName: '鲜果汇水果店', serviceProviderId: 'sp-001', creatorId: 'tm-001', createdAt: '2026-07-08', settledAt: null },
  { id: 'earn-002', type: 'transaction_commission', amount: 2240000, merchantId: 'M-20260115-00002', merchantName: '每日鲜生鲜超市', serviceProviderId: 'sp-001', creatorId: 'tm-001', createdAt: '2026-07-08', settledAt: null },
  { id: 'earn-003', type: 'transaction_commission', amount: 1680000, merchantId: 'M-20260201-00001', merchantName: '美味源小吃店', serviceProviderId: 'sp-001', creatorId: 'tm-001', createdAt: '2026-07-08', settledAt: null },
  // 本月交易分佣
  { id: 'earn-004', type: 'transaction_commission', amount: 1850000, merchantId: 'M-20260115-00001', merchantName: '鲜果汇水果店', serviceProviderId: 'sp-001', creatorId: 'tm-001', createdAt: '2026-07-07', settledAt: null },
  { id: 'earn-005', type: 'transaction_commission', amount: 2100000, merchantId: 'M-20260115-00002', merchantName: '每日鲜生鲜超市', serviceProviderId: 'sp-001', creatorId: 'tm-001', createdAt: '2026-07-05', settledAt: null },
  { id: 'earn-006', type: 'transaction_commission', amount: 1520000, merchantId: 'M-20260515-00001', merchantName: '智慧咖啡馆', serviceProviderId: 'sp-001', creatorId: 'tm-008', createdAt: '2026-07-03', settledAt: null },
  // AI 订阅分佣（按订阅金额的 10% 计算）
  { id: 'earn-007', type: 'ai_subscription_commission', amount: 90000, merchantId: 'M-20260115-00001', merchantName: '鲜果汇水果店', orderId: 'SO-20260705-00001', serviceProviderId: 'sp-001', creatorId: 'tm-001', createdAt: '2026-07-05', settledAt: null },
  { id: 'earn-008', type: 'ai_subscription_commission', amount: 90000, merchantId: 'M-20260515-00001', merchantName: '智慧咖啡馆', orderId: 'SO-20260705-00003', serviceProviderId: 'sp-001', creatorId: 'tm-008', createdAt: '2026-07-05', settledAt: null },
  { id: 'earn-009', type: 'ai_subscription_commission', amount: 320000, merchantId: 'M-20260701-00002', merchantName: '鲜美来海鲜餐厅', orderId: 'SO-20260703-00001', serviceProviderId: 'sp-001', creatorId: 'tm-001', createdAt: '2026-07-03', settledAt: null },
  // 硬件激励（每台设备激活激励 100 元）
  { id: 'earn-010', type: 'hardware_incentive', amount: 30000, merchantId: 'M-20260701-00001', merchantName: '鲜果汇龙华分店', serviceProviderId: 'sp-001', creatorId: 'tm-006', createdAt: '2026-07-05', settledAt: null },
  { id: 'earn-011', type: 'hardware_incentive', amount: 10000, merchantId: 'M-20260401-00001', merchantName: '乐享便利店', serviceProviderId: 'sp-001', creatorId: 'tm-003', createdAt: '2026-07-03', settledAt: null },
  { id: 'earn-012', type: 'hardware_incentive', amount: 10000, merchantId: 'M-20260415-00001', merchantName: '风味烧烤城', serviceProviderId: 'sp-001', creatorId: 'tm-006', createdAt: '2026-07-02', settledAt: null },
];

// ==================== 电子协议 ====================
export const mockAgreements: Agreement[] = [
  {
    id: 'agr-001',
    title: '小展 AI 音箱服务协议',
    signedAt: '2026-05-15T10:00:00Z',
    merchantId: 'M-20260115-00001',
    content: '甲方（商户）与乙方（小展 AI）就 AI 音箱服务达成如下协议：\n1. 服务内容：乙方为甲方提供 AI 语音播报、营销二维码展示等服务。\n2. 服务期限：自套餐生效之日起至到期日止。\n3. 费用标准：按所选套餐收取服务费用。\n4. 甲方保证提供的商户信息真实有效，如有变更应及时通知乙方。\n5. 乙方有权根据运营需要调整服务内容，并提前通知甲方。',
  },
  {
    id: 'agr-002',
    title: '个人信息授权协议',
    signedAt: '2026-05-15T10:00:00Z',
    merchantId: 'M-20260115-00001',
    content: '商户授权小展 AI 及其合作方在提供服务过程中收集、使用、存储商户的营业执照、法人身份证、联系方式等信息，用于商户入驻、支付结算、风控审核等必要场景。',
  },
  {
    id: 'agr-003',
    title: '小展 AI 音箱服务协议',
    signedAt: '2026-05-18T09:30:00Z',
    merchantId: 'M-20260115-00002',
    content: '甲方（商户）与乙方（小展 AI）就 AI 音箱服务达成如下协议：\n1. 服务内容：乙方为甲方提供 AI 语音播报、营销二维码展示等服务。\n2. 服务期限：自套餐生效之日起至到期日止。\n3. 费用标准：按所选套餐收取服务费用。\n4. 甲方保证提供的商户信息真实有效。',
  },
  {
    id: 'user-service',
    title: '用户服务协议',
    signedAt: '2026-01-01T00:00:00Z',
    merchantId: 'system',
    content: '欢迎您使用小展渠道管理 App。本协议是您与首展科技有限公司之间关于使用本软件服务的协议。\n1. 服务内容包括：渠道管理、商户管理、设备管理、财务结算等。\n2. 您保证提供的账号信息真实有效，不得将账号转让或借予他人使用。\n3. 您应遵守国家法律法规及平台规则，不得利用本服务从事违法违规活动。\n4. 我们保留根据运营需要调整服务内容的权利，并会提前通知您。\n5. 如您对本协议有任何疑问，请联系客服。',
  },
  {
    id: 'privacy',
    title: '隐私政策',
    signedAt: '2026-01-01T00:00:00Z',
    merchantId: 'system',
    content: '首展科技有限公司重视您的个人信息保护。\n1. 我们可能会收集您的手机号、姓名、所属服务商、设备信息等，用于提供服务、安全保障及运营分析。\n2. 我们不会向第三方出售您的个人信息，除非获得您的授权或法律法规要求。\n3. 您可以在设置中管理您的账号信息，也可以联系客服申请注销账号。\n4. 我们采取合理的安全措施保护您的信息，但互联网传输无法保证绝对安全。',
  },
];

// ==================== 统一操作日志（留存全部账号日志，App 端按 userId 筛选）====================
export const mockOperationLogs: OperationLog[] = [
  // ===== 登录（5条）=====
  { id: 'oplog-login-001', type: 'login', action: '密码登录', targetType: '系统', userId: 'tm-001', userName: '张建国', phone: '13800001001', serviceProviderId: 'sp-001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', loginMethod: 'password', sessionId: 'sess-a1b2c3d4', agreementVersion: '1.0.0', createdAt: '2026-07-02 08:30:00' },
  { id: 'oplog-login-002', type: 'login', action: '密码登录', targetType: '系统', userId: 'tm-001', userName: '张建国', phone: '13800001001', serviceProviderId: 'sp-001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', loginMethod: 'password', sessionId: 'sess-e5f6g7h8', agreementVersion: '1.0.0', createdAt: '2026-07-01 18:20:00' },
  { id: 'oplog-login-003', type: 'login', action: '短信验证码登录', targetType: '系统', userId: 'tm-002', userName: '李伟', phone: '13800001002', serviceProviderId: 'sp-001', ip: '116.23.45.67', device: 'Android / Chrome', location: '广东省广州市', result: 'success', loginMethod: 'sms', sessionId: 'sess-i9j0k1l2', agreementVersion: '1.0.0', createdAt: '2026-07-01 09:15:00' },
  { id: 'oplog-login-004', type: 'login', action: '密码登录', targetType: '系统', userId: 'tm-003', userName: '王小明', phone: '13800001003', serviceProviderId: 'sp-001', ip: '119.34.56.78', device: 'Windows / Edge', location: '广东省深圳市', result: 'fail', detail: '密码错误', loginMethod: 'password', createdAt: '2026-06-30 14:10:00' },
  { id: 'oplog-login-005', type: 'login', action: '短信验证码登录', targetType: '系统', userId: 'tm-004', userName: '陈丽', phone: '13800001004', serviceProviderId: 'sp-001', ip: '120.45.67.89', device: 'iPhone 14 / iOS 17', location: '广东省东莞市', result: 'success', loginMethod: 'sms', sessionId: 'sess-m3n4o5p6', agreementVersion: '1.0.0', createdAt: '2026-06-28 10:05:00' },

  // ===== 商户管理（6条）=====
  { id: 'oplog-mer-001', type: 'merchant', action: '新增商户', targetType: '商户', targetId: 'M-20260630-00002', targetName: '阳光便利店', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', createdAt: '2026-07-01 14:30:00' },
  { id: 'oplog-mer-002', type: 'merchant', action: '编辑商户信息', targetType: '商户', targetId: 'M-20260115-00003', targetName: '美味源小吃店', userId: 'tm-003', userName: '王小明', phone: '13800001003', ip: '119.34.56.78', device: 'Windows / Edge', location: '广东省深圳市', result: 'success', detail: '修改联系人手机号', createdAt: '2026-06-30 16:20:00' },
  { id: 'oplog-mer-003', type: 'merchant', action: '关停商户', targetType: '商户', targetId: 'M-20260115-00007', targetName: '湘味人家', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', createdAt: '2026-06-29 10:00:00' },
  { id: 'oplog-mer-004', type: 'merchant', action: '修改商户权限', targetType: '商户', targetId: 'M-20260115-00001', targetName: '鲜果汇水果店', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', detail: '开通D0结算、微信支付渠道', createdAt: '2026-07-02 09:15:00' },
  { id: 'oplog-mer-005', type: 'merchant', action: '新增商户', targetType: '商户', targetId: 'M-20260703-00001', targetName: '好邻居便利店', userId: 'tm-002', userName: '李伟', phone: '13800001002', ip: '116.23.45.67', device: 'Android / Chrome', location: '广东省广州市', result: 'success', createdAt: '2026-07-03 11:00:00' },
  { id: 'oplog-mer-006', type: 'merchant', action: '重新启用商户', targetType: '商户', targetId: 'M-20260115-00005', targetName: '优品便利店', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', createdAt: '2026-06-28 15:45:00' },

  // ===== 门店管理（3条）=====
  { id: 'oplog-store-001', type: 'store', action: '新增门店', targetType: '门店', targetId: 's-006', targetName: '鲜果汇（福田店）', userId: 'tm-004', userName: '陈丽', phone: '13800001004', ip: '120.45.67.89', device: 'iPhone 14 / iOS 17', location: '广东省东莞市', result: 'success', createdAt: '2026-07-01 10:30:00' },
  { id: 'oplog-store-002', type: 'store', action: '编辑门店信息', targetType: '门店', targetId: 's-003', targetName: '美味源小吃店', userId: 'tm-003', userName: '王小明', phone: '13800001003', ip: '119.34.56.78', device: 'Windows / Edge', location: '广东省深圳市', result: 'success', detail: '更新营业时间', createdAt: '2026-06-29 14:00:00' },
  { id: 'oplog-store-003', type: 'store', action: '关停门店', targetType: '门店', targetId: 's-005', targetName: '优品便利店', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', createdAt: '2026-06-30 11:00:00' },

  // ===== 设备管理（3条）=====
  { id: 'oplog-dev-001', type: 'device', action: '绑定设备', targetType: '设备', targetId: 'dev-006', targetName: 'AI 音响 XZ-001S', userId: 'tm-003', userName: '王小明', phone: '13800001003', ip: '119.34.56.78', device: 'Windows / Edge', location: '广东省深圳市', result: 'success', detail: '绑定至鲜果汇水果店（南山店）', createdAt: '2026-07-02 10:30:00' },
  { id: 'oplog-dev-002', type: 'device', action: '解绑设备', targetType: '设备', targetId: 'dev-003', targetName: '扫码终端 QS-200', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', detail: '设备故障回收', createdAt: '2026-06-25 09:00:00' },
  { id: 'oplog-dev-003', type: 'device', action: '编辑设备信息', targetType: '设备', targetId: 'dev-001', targetName: 'AI 音响 XZ-001', userId: 'tm-002', userName: '李伟', phone: '13800001002', ip: '116.23.45.67', device: 'Android / Chrome', location: '广东省广州市', result: 'success', detail: '更新设备备注', createdAt: '2026-07-02 15:00:00' },

  // ===== 下级服务商（4条）=====
  { id: 'oplog-sp-001', type: 'sub_provider', action: '新增下级服务商', targetType: '服务商', targetId: 'sp-005', targetName: '广州天河服务商', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', createdAt: '2026-06-20 09:00:00' },
  { id: 'oplog-sp-002', type: 'sub_provider', action: '审批通过服务商入驻', targetType: '服务商', targetId: 'sp-003', targetName: '广州汇通科技', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', createdAt: '2026-07-03 16:00:00' },
  { id: 'oplog-sp-003', type: 'sub_provider', action: '审批驳回服务商入驻', targetType: '服务商', targetId: 'sp-006', targetName: '惠州惠城服务商', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', detail: '资质不齐全', createdAt: '2026-06-18 11:00:00' },
  { id: 'oplog-sp-004', type: 'sub_provider', action: '修改服务商设备权限', targetType: '服务商', targetId: 'sp-003', targetName: '广州汇通科技', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', detail: '关闭采购审核权限', createdAt: '2026-07-04 10:00:00' },

  // ===== 人员账号（6条）=====
  { id: 'oplog-team-001', type: 'team', action: '新增人员账号', targetType: '人员账号', targetId: 'tm-008', targetName: '周杰', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', detail: '分配业务员角色', createdAt: '2026-07-04 14:00:00' },
  { id: 'oplog-team-002', type: 'team', action: '编辑人员信息', targetType: '人员账号', targetId: 'tm-003', targetName: '王小明', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', detail: '修改角色为超级管理员', createdAt: '2026-07-05 09:30:00' },
  { id: 'oplog-team-003', type: 'team', action: '关停人员账号', targetType: '人员账号', targetId: 'tm-005', targetName: '刘鑫', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', createdAt: '2026-06-20 10:00:00' },
  { id: 'oplog-team-004', type: 'team', action: '启用人员账号', targetType: '人员账号', targetId: 'tm-005', targetName: '刘鑫', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', createdAt: '2026-06-22 11:00:00' },
  { id: 'oplog-team-005', type: 'team', action: '发起实名认证', targetType: '人员账号', targetId: 'tm-006', targetName: '赵阳', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', createdAt: '2026-06-15 09:00:00' },
  { id: 'oplog-team-006', type: 'team', action: '新增人员账号', targetType: '人员账号', targetId: 'tm-004', targetName: '陈丽', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', detail: '分配业务员角色', createdAt: '2026-06-01 10:00:00' },

  // ===== 角色权限（3条）=====
  { id: 'oplog-role-001', type: 'role', action: '新增角色', targetType: '角色', targetId: 'role-004', targetName: '区域经理', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', detail: '功能权限32项，数据权限4项', createdAt: '2026-07-04 15:00:00' },
  { id: 'oplog-role-002', type: 'role', action: '编辑角色权限', targetType: '角色', targetId: 'role-003', targetName: '财务', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', detail: '新增审批中心权限', createdAt: '2026-07-05 10:00:00' },
  { id: 'oplog-role-003', type: 'role', action: '编辑角色权限', targetType: '角色', targetId: 'role-002', targetName: '业务员', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', detail: '调整数据模块可见性', createdAt: '2026-07-03 11:30:00' },

  // ===== 审批操作（2条）=====
  { id: 'oplog-apv-001', type: 'approval', action: '审批通过采购申请', targetType: '审批单', targetId: 'proc-001', targetName: '广州汇通科技采购申请', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', detail: 'AI音响 XZ-001S × 50台，¥149,500', createdAt: '2026-07-03 16:00:00' },
  { id: 'oplog-apv-002', type: 'approval', action: '审批驳回采购申请', targetType: '审批单', targetId: 'proc-002', targetName: '深圳领航网络采购申请', userId: 'tm-001', userName: '张建国', phone: '13800001001', ip: '113.88.12.34', device: 'iPhone 15 Pro / iOS 18', location: '广东省深圳市', result: 'success', detail: '库存不足，暂缓采购', createdAt: '2026-07-04 11:00:00' },
];

// ==================== 佣金明细 ====================
export const mockCommissionRecords: CommissionRecord[] = [
  { id: 'comm-001', orderNo: 'COMM20260701001', type: 'transaction', merchantName: '鲜果汇水果店', amount: 28500, status: 'settled', serviceProviderId: 'sp-001', createdAt: '2026-07-01', settledAt: '2026-07-01' },
  { id: 'comm-002', orderNo: 'COMM20260701002', type: 'transaction', merchantName: '每日鲜生鲜超市', amount: 42000, status: 'settled', serviceProviderId: 'sp-001', createdAt: '2026-07-01', settledAt: '2026-07-01' },
  { id: 'comm-003', orderNo: 'COMM20260630001', type: 'ai_subscription', merchantName: '鲜果汇水果店', amount: 90000, status: 'pending', serviceProviderId: 'sp-001', createdAt: '2026-06-30', settledAt: null },
  { id: 'comm-004', orderNo: 'COMM20260630002', type: 'hardware', merchantName: '每日鲜生鲜超市', amount: 10000, status: 'settled', serviceProviderId: 'sp-001', createdAt: '2026-06-30', settledAt: '2026-06-30' },
];

// ==================== 发票管理 ====================
export const mockInvoices: Invoice[] = [
  { id: 'inv-001', invoiceNo: 'FP2026060001', type: 'vat', title: '华南省代科技公司', taxNo: '91440300MA5G8Xxxxx', amount: 120000, status: 'issued', serviceProviderId: 'sp-001', createdAt: '2026-06-25' },
  { id: 'inv-002', invoiceNo: 'FP2026060002', type: 'normal', title: '深圳南山服务商', taxNo: '91440300MA5G8Yyyyy', amount: 50000, status: 'pending', serviceProviderId: 'sp-001', createdAt: '2026-06-28' },
];

// ==================== 对账账单 ====================
export const mockReconciliationBills: ReconciliationBill[] = [
  { id: 'bill-001', period: '2026-06', serviceProviderId: 'sp-001', totalAmount: 520000, commissionAmount: 85000, invoiceAmount: 120000, status: 'confirmed', createdAt: '2026-07-01' },
  { id: 'bill-002', period: '2026-05', serviceProviderId: 'sp-001', totalAmount: 480000, commissionAmount: 76000, invoiceAmount: 100000, status: 'confirmed', createdAt: '2026-06-01' },
];

// ==================== 培训资料 ====================
export const mockTrainingMaterials: TrainingMaterial[] = [
  // === 展业指南 (4条) ===
  { id: 'tm-001', type: 'guide', title: '新手展业指南：3 天快速上手', summary: '从设备绑定到商户入驻的完整流程。', content: '## 第一天：了解产品\n\n1. 登录 App 后进入「工作台」查看今日任务\n2. 熟悉 AI 音箱、支付终端等核心硬件产品\n3. 了解所在区域的商户分布情况\n\n## 第二天：实地展业\n\n1. 点击「商户注册」完成商户信息录入\n2. 绑定设备并确认在线状态\n3. 引导商户完成入网认证\n\n## 第三天：维护跟进\n\n1. 教会商户使用后台查看交易数据\n2. 定期回访了解商户使用情况\n3. 收集商户反馈，优化服务', tags: ['新手必看', '入门'], recommend: true, banner: true, createdAt: '2026-07-01', cover: '/images/training/banner-guide.png' },
  { id: 'tm-002', type: 'guide', title: 'AI 音箱销售话术精选', summary: '面对不同类型商户的卖点话术与场景沟通技巧。', content: '## 水果店场景\n\n强调语音播报防漏单、提升收银效率，尤其是在客流高峰期。\n\n> "老板，您家生意这么好，忙的时候容易漏单。这台 AI 音箱每笔交易都会自动播报，再也不会少收款了。"\n\n## 餐饮店场景\n\n强调扫码点餐、提升翻台率。\n\n> "顾客扫码就能点餐，后厨自动出单，省去了服务员来回跑的时间，翻台率能提升不少。"\n\n## 便利店场景\n\n强调夜间防漏单。\n\n> "晚上客人少的时候，店员容易走神，AI 音箱 24 小时在线播报，每一笔都清清楚楚。"', tags: ['话术', '销售技巧'], recommend: true, createdAt: '2026-07-02' },
  { id: 'tm-005', type: 'guide', title: '商户入驻常见问题 FAQ', summary: '商户入驻过程中的高频问题和解决方案汇总。', content: '## Q1：商户提交资料后一直审核不通过\n\n- 检查营业执照是否清晰可辨\n- 确认法人信息与营业执照一致\n- 门店照片需包含门头和店内环境\n\n## Q2：绑定的设备一直显示离线\n\n- 检查设备是否通电\n- 确认 WiFi 密码是否正确\n- 尝试长按设备 RESET 键重启\n\n## Q3：商户手机号已被注册\n\n- 使用「忘记密码」功能找回\n- 如已离职需联系管理员重新分配', tags: ['FAQ', '常见问题'], createdAt: '2026-06-28' },
  { id: 'tm-006', type: 'guide', title: '设备激活与日常维护手册', summary: 'AI 音箱/支付终端的激活流程与常见故障排查。', content: '## 设备激活流程\n\n1. 打开旺宝 AI 服务商版 App\n2. 点击「扫码激活」扫描设备二维码\n3. 选择绑定的商户和门店\n4. 等待设备联网并确认在线\n\n## 日常维护\n\n- 每月检查设备固件版本\n- 清理设备表面灰尘\n- 检查电源线是否完好\n\n## 常见故障\n\n- 无法联网：检查 WiFi 密码或重启路由器\n- 语音播报无声：检查音量设置\n- 扫码无效：确认二维码完好', tags: ['设备', '激活'], createdAt: '2026-06-25' },

  // === 课程精选 (4条) ===
  { id: 'tm-003', type: 'course', title: '如何提升商户续约率', summary: '30 分钟课程，系统讲解续约跟进技巧与客户关系维护。', content: '## 课程大纲\n\n### 第一部分：到期前准备（前 30 天）\n\n1. 系统自动发送续费提醒\n2. 主动电话沟通了解商户使用情况\n3. 记录商户反馈和潜在问题\n\n### 第二部分：续费方案设计\n\n1. 根据商户使用数据推荐合适的套餐\n2. 提供续费优惠组合方案\n3. 对比新旧方案的优劣\n\n### 第三部分：常见拒绝话术应对\n\n- "太贵了" → "您看一下日均成本其实很低的..."\n- "用不上" → "数据显示您店里每天有 XX 笔交易用到了..."\n- "再看看" → "那我下周再来和您确认"', tags: ['进阶', '客户运营'], recommend: true, banner: true, createdAt: '2026-07-03', cover: '/images/training/banner-course.png' },
  { id: 'tm-004', type: 'course', title: '下级服务商招募与管理', summary: 'L1 服务商如何高效发展和管理下级服务商网络。', content: '## 课程目标\n\n帮助你建立高效的下级服务商网络，实现区域覆盖最大化。\n\n### 第一部分：准入标准\n\n1. 资质要求：营业执照、团队规模、行业经验\n2. 业务能力评估：是否有地推经验\n3. 合作意愿：对业务模式的理解和认同\n\n### 第二部分：分润政策\n\n- 各级服务商的佣金分成比例\n- 绩效奖励机制\n- 结算周期和方式\n\n### 第三部分：日常管理\n\n- 定期数据复盘\n- 人员培训和赋能\n- 问题反馈和处理机制', tags: ['进阶', '管理'], recommend: true, createdAt: '2026-07-04' },
  { id: 'tm-007', type: 'course', title: '数据分析入门：看懂商户运营数据', summary: '20 分钟学会解读交易趋势、流失预警和营收分析。', content: '## 你会学到什么\n\n### 核心指标解读\n\n- **日交易笔数**：反映门店客流和活跃度\n- **客单价**：了解顾客消费水平\n- **退款率**：服务质量的重要指标\n\n### 趋势分析\n\n- 周环比/月环比计算\n- 节假日前后的数据对比\n- 竞品区域的 benchmark\n\n### 预警信号\n\n- 连续 3 天无交易 → 可能设备故障或商户经营异常\n- 退款率突然升高 → 可能服务问题\n- 客单价持续下降 → 可能消费降级', tags: ['数据', '运营分析'], createdAt: '2026-06-30' },
  { id: 'tm-008', type: 'course', title: '高效时间管理：日均拜访 20 家商户', summary: '分享一线业务员的实操经验，优化路线规划和工作节奏。', content: '## 为什么需要时间管理\n\n一线业务员每天都面临大量商户拜访、设备维护和异常处理任务。高效的时间管理能让你：\n\n- 日均拜访量提升 30%\n- 减少无效路程\n- 有更多时间做高质量沟通\n\n## 四步路线规划法\n\n1. **区域分区**：按地理位置将负责区域划分为 4-5 个片区\n2. **优先级排序**：新商户 > 续费商户 > 异常商户 > 常规回访\n3. **路径优化**：使用 App 地图功能，同一片区的商户按最短路径排列\n4. **时间预估**：每个商户预留 10-15 分钟，留出缓冲时间\n\n## 每日复盘\n\n- 今日完成量和目标对比\n- 未完成的原��分析\n- 明日的重点拜访清单', tags: ['效率', '时间管理'], banner: true, createdAt: '2026-07-05', cover: '/images/training/banner-starter.png' },
];

// ==================== 反馈工单 ====================
export const mockFeedbackTickets: FeedbackTicket[] = [
  { id: 'ticket-001', type: 'consult', content: '请问如何批量导入商户？', contact: '13800001001', images: [], status: 'resolved', createdAt: '2026-06-28T10:00:00Z' },
  { id: 'ticket-002', type: 'bug', content: '商户详情页偶尔出现白屏。', contact: '13800001002', images: [], status: 'processing', createdAt: '2026-07-01T14:00:00Z' },
];

// ==================== 数据中心 ====================
// 流失门店
export const mockLostStores = [
  { id: 'lost-001', name: '兴盛水果店', merchantName: '兴旺生鲜批发', address: '深圳市宝安区', lostAt: '2026-06-15', reason: '商户关停' },
  { id: 'lost-002', name: '天天便利店', merchantName: '阳光便利店', address: '深圳市南山区', lostAt: '2026-06-20', reason: '设备解绑' },
  { id: 'lost-003', name: '美味餐厅', merchantName: '美味源小吃店', address: '深圳市龙华区', lostAt: '2026-06-25', reason: '主动关停' },
  { id: 'lost-004', name: '时尚服饰店', merchantName: '新潮服装店', address: '深圳市福田区', lostAt: '2026-07-01', reason: '合约到期' },
];

// 退款交易
export const mockRefundTransactions: Transaction[] = [
  { id: 'ref-001', merchantId: 'M-20260115-00001', merchantName: '鲜果汇水果店', storeId: 's-001', amount: 3500, count: 1, serviceProviderId: 'sp-001', createdAt: '2026-07-02' },
  { id: 'ref-002', merchantId: 'M-20260115-00002', merchantName: '每日鲜生鲜超市', storeId: 's-002', amount: 1200, count: 1, serviceProviderId: 'sp-001', createdAt: '2026-07-02' },
  { id: 'ref-003', merchantId: 'M-20260115-00004', merchantName: '茶语时光烘焙坊', storeId: 's-004', amount: 6800, count: 1, serviceProviderId: 'sp-001', createdAt: '2026-07-01' },
  { id: 'ref-004', merchantId: 'M-20260115-00005', merchantName: '优品便利店', storeId: 's-005', amount: 2500, count: 1, serviceProviderId: 'sp-001', createdAt: '2026-07-01' },
];

// 团队作业排行
export const mockTeamRankings = [
  { id: 'sp-001', name: '华南省代科技公司', newMerchants: 48, activeMerchants: 1820, rank: 1 },
  { id: 'sp-002', name: '深圳智联商贸', newMerchants: 32, activeMerchants: 520, rank: 2 },
  { id: 'sp-003', name: '广州汇通科技', newMerchants: 28, activeMerchants: 410, rank: 3 },
  { id: 'sp-006', name: '佛山鼎丰网络', newMerchants: 20, activeMerchants: 260, rank: 4 },
  { id: 'sp-007', name: '珠海迅达科技', newMerchants: 0, activeMerchants: 0, rank: 5 },
];

// 人员作业排行
export const mockStaffRankings = [
  { id: 'tm-001', name: '张建国', newMerchants: 18, activeMerchants: 685, newDevices: 42, rank: 1 },
  { id: 'tm-003', name: '王小明', newMerchants: 15, activeMerchants: 520, newDevices: 35, rank: 2 },
  { id: 'tm-004', name: '陈丽', newMerchants: 12, activeMerchants: 380, newDevices: 28, rank: 3 },
  { id: 'tm-006', name: '赵阳', newMerchants: 10, activeMerchants: 245, newDevices: 20, rank: 4 },
  { id: 'tm-008', name: '周杰', newMerchants: 8, activeMerchants: 190, newDevices: 16, rank: 5 },
];

// AI 播放数据（按日）
export const mockAiPlaybackData: Record<string, { voiceCount: number; merchantCount: number }> = {
  '2026-07-02': { voiceCount: 1076, merchantCount: 8 },
  '2026-07-01': { voiceCount: 1250, merchantCount: 9 },
  '2026-06-30': { voiceCount: 1180, merchantCount: 9 },
  '2026-06-29': { voiceCount: 1320, merchantCount: 10 },
  '2026-06-28': { voiceCount: 980, merchantCount: 8 },
  '2026-06-27': { voiceCount: 1140, merchantCount: 10 },
  '2026-06-26': { voiceCount: 1560, merchantCount: 10 },
};

// 领券核销数据
export const mockCouponData = {
  issuedCount: 1250,
  redeemedCount: 480,
  redemptionRate: 38.4,
  issuedAmount: 125000,
  redeemedAmount: 48000,
};

// AI 套餐转化数据
export const mockConversionData = {
  trialToPaidRate: 68.5,
  renewalRate: 82.3,
  trialCount: 200,
  paidCount: 137,
  renewalCount: 113,
};

// 过去 3 个月有交易的活跃商户 ID
export const mockActiveMerchantIds = new Set([
  'M-20260115-00001', 'M-20260115-00002', 'M-20260115-00003',
  'M-20260115-00004', 'M-20260115-00005', 'M-20260115-00006',
  'M-20260115-00007', 'M-20260115-00008', 'M-20260115-00010',
]);

// 今天新增的商户/门店（mock）
export const mockTodayNewMerchantCount = 3;
export const mockTodayNewStoreCount = 5;

// 商户审核
export const mockMerchantAuditFailed = 4;
export const mockMerchantNetworkSuccess = 128;

// ==================== 旺宝精灵数据中心 Mock ====================

// 异常提醒明细列表
export interface AiAlertItem {
  id: string
  type: 'risk' | 'device' | 'cert' | 'other'
  level: 'high' | 'medium' | 'low'
  merchantName: string
  description: string
  createdAt: string
}

export const mockAiAlerts: AiAlertItem[] = [
  { id: 'alert-001', type: 'risk', level: 'high', merchantName: '鲜美来海鲜餐厅', description: '近7日语音播放量骤降80%，疑似设备故障', createdAt: '2026-07-07 09:30' },
  { id: 'alert-002', type: 'device', level: 'high', merchantName: '老街烧烤店', description: '设备持续离线超过72小时，请确认是否需要售后维修', createdAt: '2026-07-06 14:15' },
  { id: 'alert-003', type: 'risk', level: 'medium', merchantName: '粤港茶餐厅', description: '扫码核销率异常低于区域均值50%，建议回访商户', createdAt: '2026-07-06 10:00' },
  { id: 'alert-004', type: 'cert', level: 'medium', merchantName: '鲜果汇水果店', description: '营业执照将于15天后到期，请及时提醒商户更新', createdAt: '2026-07-05 16:30' },
  { id: 'alert-005', type: 'risk', level: 'low', merchantName: '乐享茶饮店', description: 'AI订阅试用期将于3天后到期，建议跟进续费转化', createdAt: '2026-07-05 11:00' },
  { id: 'alert-006', type: 'device', level: 'low', merchantName: '南山数码港', description: '设备固件版本落后2个版本，建议远程升级', createdAt: '2026-07-04 08:45' },
]
export const mockAiAlertCount = mockAiAlerts.length

// 即将到期商户明细
export interface ExpiringMerchantItem {
  id: string
  merchantName: string
  expireType: 'subscription' | 'cert'
  expireDate: string
  daysLeft: number
}

export const mockExpiringMerchants: ExpiringMerchantItem[] = [
  { id: 'exp-001', merchantName: '鲜果汇水果店', expireType: 'cert', expireDate: '2026-07-23', daysLeft: 15 },
  { id: 'exp-002', merchantName: '乐享茶饮店', expireType: 'subscription', expireDate: '2026-07-11', daysLeft: 3 },
  { id: 'exp-003', merchantName: '优品便利店', expireType: 'subscription', expireDate: '2026-07-18', daysLeft: 10 },
  { id: 'exp-004', merchantName: '茶语时光烘焙坊', expireType: 'cert', expireDate: '2026-08-05', daysLeft: 28 },
  { id: 'exp-005', merchantName: '新潮服装店', expireType: 'subscription', expireDate: '2026-07-25', daysLeft: 17 },
  { id: 'exp-006', merchantName: '每日鲜生鲜超市', expireType: 'cert', expireDate: '2026-08-12', daysLeft: 35 },
  { id: 'exp-007', merchantName: '四季鲜果园', expireType: 'subscription', expireDate: '2026-07-30', daysLeft: 22 },
]
export const mockExpiringMerchantCount = mockExpiringMerchants.length

// 月度收入明细（单位分）
export interface MonthlyRevenueItem {
  month: string
  subscriptionRevenue: number
  deviceRevenue: number
}

export const mockMonthlyRevenueData: MonthlyRevenueItem[] = [
  { month: '2026-01', subscriptionRevenue: 9800000, deviceRevenue: 5200000 },
  { month: '2026-02', subscriptionRevenue: 10200000, deviceRevenue: 4800000 },
  { month: '2026-03', subscriptionRevenue: 11500000, deviceRevenue: 6500000 },
  { month: '2026-04', subscriptionRevenue: 10800000, deviceRevenue: 7200000 },
  { month: '2026-05', subscriptionRevenue: 12100000, deviceRevenue: 7800000 },
  { month: '2026-06', subscriptionRevenue: 12500000, deviceRevenue: 8100000 },
  { month: '2026-07', subscriptionRevenue: 12800000, deviceRevenue: 8600000 },
]

// 月度设备激活趋势
export interface DeviceActivationTrendItem {
  month: string
  newActivated: number
  cumulative: number
}

export const mockDeviceActivationTrend: DeviceActivationTrendItem[] = [
  { month: '2026-01', newActivated: 180, cumulative: 180 },
  { month: '2026-02', newActivated: 210, cumulative: 390 },
  { month: '2026-03', newActivated: 260, cumulative: 650 },
  { month: '2026-04', newActivated: 195, cumulative: 845 },
  { month: '2026-05', newActivated: 230, cumulative: 1075 },
  { month: '2026-06', newActivated: 200, cumulative: 1275 },
  { month: '2026-07', newActivated: 145, cumulative: 1420 },
]

// 订阅月费收入（单位分）
export const mockMonthlySubscriptionRevenue = 12800000;

// 设备收入（单位分）
export const mockDeviceRevenue = 8600000;

// 总商户数（sp-001）
export const mockTotalMerchantCount = 1950;

// 活跃商户数
export const mockActiveMerchantCount = 1280;

// 设备激活数
export const mockDeviceActivatedCount = 1420;

// 试用转付费率
export const mockTrialToPaidRate = 68.5;

// 续费率
export const mockRenewalRate = 82.3;

// 流失门店数
export const mockLostStoreCount = 12;

// ==================== 趋势指标（环比/同比） ====================
// 核心数据趋势
export const mockTrialMerchantTrend = '+12.5';       // 商户试用环比
export const mockSubscriptionTrend = '+8.3';         // 商户订阅环比
export const mockRenewalTrend = '+15.2';             // 商户续费环比
export const mockNewStoreTrend = '+22.0';            // 新增门店环比

// 经营概览趋势
export const mockMerchantDeviceTrend = '+6.8';       // 商户设备数据环比
export const mockTotalMerchantTrend = '+4.2';        // 总商户数环比
export const mockActiveMerchantTrend = '+3.5';       // 活跃商户数环比

// 收入概览趋势
export const mockTotalRevenueTrend = '+18.5';         // 总收入环比
export const mockMonthlySubRevenueTrend = '+12.1';   // 月费收入环比
export const mockDeviceRevenueTrend = '+23.8';       // 设备收入环比

// 设备概览趋势
export const mockDeviceActivatedTrend_val = '+9.6';  // 设备激活数环比
export const mockTrialToPaidTrend = '+5.2';          // 试用转付费率提升
export const mockRenewalRateTrend = '+3.1';          // 续费率提升

// 流失门店趋势
export const mockLostStoreTrend = '-8.0';            // 流失门店数环比（下降好）

// ==================== 核心数据每日趋势 ====================
export interface CoreDataDailyItem {
  date: string
  trialCount: number
  subscriptionCount: number
  renewalCount: number
  newStoreCount: number
}

export const mockCoreDataDailyTrend: CoreDataDailyItem[] = [
  { date: '2026-07-01', trialCount: 28, subscriptionCount: 186, renewalCount: 14, newStoreCount: 8 },
  { date: '2026-07-02', trialCount: 32, subscriptionCount: 192, renewalCount: 18, newStoreCount: 12 },
  { date: '2026-07-03', trialCount: 35, subscriptionCount: 195, renewalCount: 15, newStoreCount: 10 },
  { date: '2026-07-04', trialCount: 29, subscriptionCount: 190, renewalCount: 12, newStoreCount: 7 },
  { date: '2026-07-05', trialCount: 38, subscriptionCount: 198, renewalCount: 20, newStoreCount: 15 },
  { date: '2026-07-06', trialCount: 41, subscriptionCount: 202, renewalCount: 22, newStoreCount: 11 },
  { date: '2026-07-07', trialCount: 45, subscriptionCount: 208, renewalCount: 25, newStoreCount: 18 },
]

// 周期对比数据（今日/昨日、本周/上周、本月/上月）
export interface CoreDataPeriodCompare {
  label: string
  trialCurrent: number
  trialCompare: number
  subscriptionCurrent: number
  subscriptionCompare: number
  renewalCurrent: number
  renewalCompare: number
  newStoreCurrent: number
  newStoreCompare: number
}

export const mockCoreDataPeriods: CoreDataPeriodCompare[] = [
  { label: '今日 vs 昨日', trialCurrent: 45, trialCompare: 41, subscriptionCurrent: 208, subscriptionCompare: 202, renewalCurrent: 25, renewalCompare: 22, newStoreCurrent: 18, newStoreCompare: 11 },
  { label: '本周 vs 上周', trialCurrent: 248, trialCompare: 195, subscriptionCurrent: 1371, subscriptionCompare: 1310, renewalCurrent: 126, renewalCompare: 108, newStoreCurrent: 81, newStoreCompare: 65 },
  { label: '本月 vs 上月', trialCurrent: 248, trialCompare: 220, subscriptionCurrent: 1371, subscriptionCompare: 1280, renewalCurrent: 126, renewalCompare: 95, newStoreCurrent: 81, newStoreCompare: 72 },
]



