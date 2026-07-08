import { createContext, useContext, useState, useCallback } from 'react';
import {
  mockMerchants, mockDevices, mockSubscriptionOrders,
  mockFollowUpRecords, mockMerchantMemberAccounts,
} from '@/lib/mock-data';
import type {
  Merchant, Store, StoreStatus, IndustryType,
  SubscriptionOrder, FollowUpRecord, MerchantMemberAccount, Device,
} from '@/types';

export interface MerchantCreateForm {
  merchantName: string;
  ownerName: string;
  ownerPhone: string;
  industry: IndustryType;
  storeName: string;
  storeAddress: string;
  storePhone: string;
  storePhotos: string[];
  businessStart: string;
  businessEnd: string;
  serviceProviderId: string;
  creatorId?: string;
  creatorName?: string;
}

export interface StoreCreateForm {
  storeName: string;
  storeAddress: string;
  storePhone: string;
  storePhotos: string[];
  businessStart?: string;
  businessEnd?: string;
}

interface MerchantsContextValue {
  merchants: Merchant[];
  devices: Device[];
  subscriptionOrders: SubscriptionOrder[];
  followUpRecords: FollowUpRecord[];
  merchantMemberAccounts: MerchantMemberAccount[];
  getMerchantById: (id: string) => Merchant | null;
  getDeviceBySn: (sn: string) => Device | null;
  addMerchant: (form: MerchantCreateForm) => Merchant;
  updateMerchant: (id: string, data: Partial<Merchant>) => void;
  closeMerchant: (id: string) => void;
  addStore: (merchantId: string, form: StoreCreateForm) => Store;
  updateStore: (merchantId: string, storeId: string, data: Partial<Store>) => void;
  toggleStoreStatus: (merchantId: string, storeId: string, nextStatus: StoreStatus) => void;
  activateDevice: (sn: string, merchantId: string, storeId: string) => boolean;
  getDeviceCountByStore: (storeId: string) => number;
  getVoiceCountByStore: (storeId: string) => number;
  getQrScanCountByStore: (storeId: string) => number;
  getSubscriptionOrdersByMerchantId: (merchantId: string) => SubscriptionOrder[];
  getFollowUpRecordsByMerchantId: (merchantId: string) => FollowUpRecord[];
  addSubscriptionOrder: (order: Omit<SubscriptionOrder, 'id' | 'orderNo'>) => SubscriptionOrder;
  addFollowUpRecord: (record: Omit<FollowUpRecord, 'id'>) => FollowUpRecord;
}

const MerchantsContext = createContext<MerchantsContextValue | null>(null);

function generateMerchantId(existing: Merchant[]) {
  const now = new Date();
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const prefix = `M-${dateStr}-`;
  let seq = 1;
  existing.forEach(m => {
    if (m.id.startsWith(prefix)) {
      const num = parseInt(m.id.slice(prefix.length), 10);
      if (!isNaN(num) && num >= seq) seq = num + 1;
    }
  });
  return `${prefix}${String(seq).padStart(5, '0')}`;
}

function generateSubscriptionOrderNo(existing: SubscriptionOrder[]) {
  const now = new Date();
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const prefix = `SO-${dateStr}-`;
  let seq = 1;
  existing.forEach(o => {
    if (o.orderNo.startsWith(prefix)) {
      const num = parseInt(o.orderNo.slice(prefix.length), 10);
      if (!isNaN(num) && num >= seq) seq = num + 1;
    }
  });
  return `${prefix}${String(seq).padStart(5, '0')}`;
}

export function MerchantsProvider({ children }: { children: React.ReactNode }) {
  const [merchants, setMerchants] = useState<Merchant[]>(mockMerchants);
  const [devices, setDevices] = useState<Device[]>(mockDevices);
  const [subscriptionOrders, setSubscriptionOrders] = useState<SubscriptionOrder[]>(mockSubscriptionOrders);
  const [followUpRecords, setFollowUpRecords] = useState<FollowUpRecord[]>(mockFollowUpRecords);
  const [merchantMemberAccounts, setMerchantMemberAccounts] = useState<MerchantMemberAccount[]>(mockMerchantMemberAccounts);

  const getMerchantById = useCallback((id: string) => {
    return merchants.find(m => m.id === id) || null;
  }, [merchants]);

  const getDeviceBySn = useCallback((sn: string) => {
    return devices.find(d => d.sn === sn) || null;
  }, [devices]);

  const getDeviceCountByStore = useCallback((storeId: string) => {
    return devices.filter(d => d.storeId === storeId).length;
  }, [devices]);

  const getVoiceCountByStore = useCallback((storeId: string) => {
    return devices
      .filter(d => d.storeId === storeId)
      .reduce((sum, d) => sum + d.dailyVoiceCount, 0);
  }, [devices]);

  const getQrScanCountByStore = useCallback((storeId: string) => {
    return devices
      .filter(d => d.storeId === storeId)
      .reduce((sum, d) => sum + d.qrScanCount, 0);
  }, [devices]);

  const getSubscriptionOrdersByMerchantId = useCallback((merchantId: string) => {
    return subscriptionOrders.filter(o => o.merchantId === merchantId).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }, [subscriptionOrders]);

  const getFollowUpRecordsByMerchantId = useCallback((merchantId: string) => {
    return followUpRecords.filter(r => r.merchantId === merchantId).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }, [followUpRecords]);

  const addMerchant = useCallback((form: MerchantCreateForm) => {
    const now = new Date().toISOString().slice(0, 10);
    const newMerchantId = generateMerchantId(merchants);
    const newStoreId = `s-${Date.now()}`;
    const defaultPassword = form.ownerPhone.slice(-6);
    const newMerchant: Merchant = {
      id: newMerchantId,
      name: form.merchantName,
      brandName: form.merchantName,
      industry: form.industry,
      contactPerson: form.ownerName,
      contactPhone: form.ownerPhone,
      status: 'active',
      serviceProviderId: form.serviceProviderId,
      creatorId: form.creatorId,
      creatorName: form.creatorName || '',
      activatedAt: now,
      createdAt: now,
      monthlyRevenue: 0,
      province: '广东省',
      city: '深圳市',
      district: '',
      address: form.storeAddress,
      remark: '',
      networkStatus: 'not_started',
      alipayAuthStatus: 'unverified',
      wechatAuthStatus: 'unverified',
      stores: [
        {
          id: newStoreId,
          name: form.storeName,
          address: form.storeAddress,
          phone: form.storePhone,
          photos: form.storePhotos,
          merchantId: newMerchantId,
          status: 'operating',
          createdAt: now,
          deviceIds: [],
          dailyVoiceCount: 0,
          qrScanCount: 0,
          businessStart: form.businessStart,
          businessEnd: form.businessEnd,
        },
      ],
    };
    const newAccount: MerchantMemberAccount = {
      id: `mma-${Date.now()}`,
      merchantId: newMerchantId,
      phone: form.ownerPhone,
      password: defaultPassword,
      createdAt: new Date().toISOString(),
    };
    setMerchants(prev => [newMerchant, ...prev]);
    setMerchantMemberAccounts(prev => [...prev, newAccount]);
    return newMerchant;
  }, [merchants]);

  const addSubscriptionOrder = useCallback((order: Omit<SubscriptionOrder, 'id' | 'orderNo'>) => {
    const newOrder: SubscriptionOrder = {
      ...order,
      id: `so-${Date.now()}`,
      orderNo: generateSubscriptionOrderNo(subscriptionOrders),
    };
    setSubscriptionOrders(prev => [newOrder, ...prev]);
    return newOrder;
  }, [subscriptionOrders]);

  const addFollowUpRecord = useCallback((record: Omit<FollowUpRecord, 'id'>) => {
    const newRecord: FollowUpRecord = {
      ...record,
      id: `fu-${Date.now()}`,
    };
    setFollowUpRecords(prev => [newRecord, ...prev]);
    return newRecord;
  }, []);

  const updateMerchant = useCallback((id: string, data: Partial<Merchant>) => {
    setMerchants(prev => prev.map(m => {
      if (m.id !== id) return m;
      const updated = { ...m, ...data };
      if (updated.status === 'inactive') {
        updated.stores = updated.stores.map(s => ({ ...s, status: 'suspended' as const }));
      }
      return updated;
    }));
  }, []);

  const closeMerchant = useCallback((id: string) => {
    setMerchants(prev => prev.map(m => {
      if (m.id !== id) return m;
      return {
        ...m,
        status: 'inactive' as const,
        stores: m.stores.map(s => ({ ...s, status: 'suspended' as const })),
      };
    }));
  }, []);

  const addStore = useCallback((merchantId: string, form: StoreCreateForm) => {
    const newStoreId = `s-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const now = new Date().toISOString().slice(0, 10);
    const newStore: Store = {
      id: newStoreId,
      name: form.storeName,
      industry: form.storeIndustry,
      businessStart: form.businessStart,
      businessEnd: form.businessEnd,
      address: form.storeAddress,
      phone: form.storePhone,
      photos: form.storePhotos,
      merchantId,
      status: 'operating',
      createdAt: now,
      deviceIds: [],
      dailyVoiceCount: 0,
      qrScanCount: 0,
    };
    setMerchants(prev => prev.map(m => {
      if (m.id !== merchantId) return m;
      return { ...m, stores: [...m.stores, newStore] };
    }));
    return newStore;
  }, []);

  const updateStore = useCallback((merchantId: string, storeId: string, data: Partial<Store>) => {
    setMerchants(prev => prev.map(m => {
      if (m.id !== merchantId) return m;
      return {
        ...m,
        stores: m.stores.map(s => (s.id === storeId ? { ...s, ...data } : s)),
      };
    }));
  }, []);

  const toggleStoreStatus = useCallback((merchantId: string, storeId: string, nextStatus: StoreStatus) => {
    setMerchants(prev => prev.map(m => {
      if (m.id !== merchantId) return m;
      // 商户已停用时，禁止将门店状态改为营业中
      if (m.status === 'inactive' && nextStatus === 'operating') {
        return m;
      }
      return {
        ...m,
        stores: m.stores.map(s => (s.id === storeId ? { ...s, status: nextStatus } : s)),
      };
    }));
  }, []);

  const activateDevice = useCallback((sn: string, merchantId: string, storeId: string) => {
    let found = false;
    const merchant = merchants.find(m => m.id === merchantId);
    const merchantName = merchant?.name || null;
    setDevices(prev => prev.map(d => {
      if (d.sn !== sn) return d;
      found = true;
      return {
        ...d,
        isActivated: true,
        isBound: true,
        onlineStatus: 'online',
        merchantId,
        merchantName,
        storeId,
      };
    }));
    // Also add deviceId to the store's deviceIds
    if (found) {
      setMerchants(prev => prev.map(m => {
        if (m.id !== merchantId) return m;
        return {
          ...m,
          stores: m.stores.map(s => {
            if (s.id !== storeId) return s;
            const deviceToFind = devices.find(d => d.sn === sn);
            const deviceId = deviceToFind?.id || sn;
            if (s.deviceIds.includes(deviceId)) return s;
            return { ...s, deviceIds: [...s.deviceIds, deviceId] };
          }),
        };
      }));
    }
    return found;
  }, [devices, merchants]);

  return (
    <MerchantsContext.Provider
      value={{
        merchants,
        devices,
        subscriptionOrders,
        followUpRecords,
        merchantMemberAccounts,
        getMerchantById,
        getDeviceBySn,
        addMerchant,
        updateMerchant,
        closeMerchant,
        addStore,
        updateStore,
        toggleStoreStatus,
        activateDevice,
        getDeviceCountByStore,
        getVoiceCountByStore,
        getQrScanCountByStore,
        getSubscriptionOrdersByMerchantId,
        getFollowUpRecordsByMerchantId,
        addSubscriptionOrder,
        addFollowUpRecord,
      }}
    >
      {children}
    </MerchantsContext.Provider>
  );
}

export function useMerchantContext() {
  const ctx = useContext(MerchantsContext);
  if (!ctx) throw new Error('useMerchantContext must be used within MerchantsProvider');
  return ctx;
}
