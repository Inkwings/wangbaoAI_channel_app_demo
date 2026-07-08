import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/hooks/useAuth'
import { MerchantsProvider } from '@/hooks/useMerchants'
import { TeamProvider } from '@/hooks/useTeam'
import { RolesProvider } from '@/hooks/useRoles'
import { MessagesProvider } from '@/hooks/useMessages'
import { ToastProvider } from '@/components/ui/toast'
import MobileLayout from '@/components/layouts/MobileLayout'
import Login from '@/pages/Login'
import SplashScreen from '@/pages/SplashScreen'
import ForgotPassword from '@/pages/ForgotPassword'
import Workbench from '@/pages/Workbench'
import FeatureMenu from '@/pages/FeatureMenu'
import DeviceCenter from '@/pages/DeviceCenter'
import DeviceDetail from '@/pages/DeviceDetail'
import ScanActivate from '@/pages/ScanActivate'
import MerchantCenter from '@/pages/MerchantCenter'
import MerchantRegister from '@/pages/MerchantRegister'
import MerchantDetail from '@/pages/MerchantDetail'
import MerchantEdit from '@/pages/MerchantEdit'
import MerchantPermissions from '@/pages/MerchantPermissions'
import StoreDetail from '@/pages/StoreDetail'
import AgreementDetail from '@/pages/AgreementDetail'
import BusinessCenter from '@/pages/BusinessCenter'
import DataCenter from '@/pages/DataCenter'
import TeamCenter from '@/pages/TeamCenter'
import TeamMemberDetail from '@/pages/TeamMemberDetail'
import RoleManagement from '@/pages/RoleManagement'
import RoleDetail from '@/pages/RoleDetail'
import Mine from '@/pages/Mine'
import Settings from '@/pages/Settings'
import Messages from '@/pages/Messages'
import MessageDetail from '@/pages/MessageDetail'
import TodoList from '@/pages/TodoList'
import TodoDetail from '@/pages/TodoDetail'
import SubProviders from '@/pages/SubProviders'
import SubProviderCreate from '@/pages/SubProviderCreate'
import SubProviderDetail from '@/pages/SubProviderDetail'
import Logs from '@/pages/Logs'
import Finance from '@/pages/Finance'
import Reconciliation from '@/pages/Reconciliation'
import Training from '@/pages/Training'
import TrainingList from '@/pages/TrainingList'
import TrainingDetail from '@/pages/TrainingDetail'
import CustomerService from '@/pages/CustomerService'
import DownloadMerchantApp from '@/pages/DownloadMerchantApp'
import AiAssistant from '@/pages/AiAssistant'
import ApprovalCenter from '@/pages/ApprovalCenter'
import ApprovalDetail from '@/pages/ApprovalDetail'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function AppRoutes() {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>
      <Route path="/" element={<SplashScreen />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route
          path="/app"
          element={
            <PrivateRoute>
              <MobileLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/app/workbench" replace />} />
          <Route path="workbench" element={<Workbench />} />
          <Route path="features" element={<FeatureMenu />} />
          <Route path="ai" element={<AiAssistant />} />
          <Route path="devices" element={<DeviceCenter />} />
          <Route path="devices/:id" element={<DeviceDetail />} />
          <Route path="scan" element={<ScanActivate />} />
          <Route path="merchants" element={<MerchantCenter />} />
          <Route path="merchants/register" element={<MerchantRegister />} />
          <Route path="merchants/:id" element={<MerchantDetail />} />
          <Route path="merchants/:id/edit" element={<MerchantEdit />} />
          <Route path="merchants/:id/permissions" element={<MerchantPermissions />} />
          <Route path="stores/:storeId" element={<StoreDetail />} />
          <Route path="agreements/:id" element={<AgreementDetail />} />
          <Route path="business" element={<BusinessCenter />} />
          <Route path="data-center" element={<DataCenter />} />
          <Route path="messages" element={<Messages />} />
          <Route path="messages/:id" element={<MessageDetail />} />
          <Route path="todos" element={<TodoList />} />
          <Route path="todos/:id" element={<TodoDetail />} />
          <Route path="team" element={<TeamCenter />} />
          <Route path="team/:id" element={<TeamMemberDetail />} />
          <Route path="roles" element={<RoleManagement />} />
          <Route path="roles/:id" element={<RoleDetail />} />
          <Route path="mine" element={<Mine />} />
          <Route path="settings" element={<Settings />} />
          <Route path="sub-providers" element={<SubProviders />} />
          <Route path="sub-providers/create" element={<SubProviderCreate />} />
          <Route path="sub-providers/:id" element={<SubProviderDetail />} />
          <Route path="logs" element={<Logs />} />
          <Route path="finance" element={<Finance />} />
          <Route path="reconciliation" element={<Reconciliation />} />
          <Route path="training" element={<Training />} />
          <Route path="training/guides" element={<TrainingList />} />
          <Route path="training/courses" element={<TrainingList />} />
          <Route path="training/:id" element={<TrainingDetail />} />
          <Route path="customer-service" element={<CustomerService />} />
          <Route path="download-merchant" element={<DownloadMerchantApp />} />
          <Route path="approval-center" element={<ApprovalCenter />} />
          <Route path="approval-center/:id" element={<ApprovalDetail />} />
        </Route>
      <Route path="*" element={<Navigate to={isAuthenticated ? '/app/workbench' : '/login'} replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <RolesProvider>
          <MerchantsProvider>
            <TeamProvider>
              <AuthProvider>
                <MessagesProvider>
                  <AppRoutes />
                </MessagesProvider>
              </AuthProvider>
            </TeamProvider>
          </MerchantsProvider>
        </RolesProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
