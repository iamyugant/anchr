import { Navigate, Route, Routes, useLocation } from 'react-router-dom'

import { DeviceFrame } from '@/prototype/DeviceFrame'
import { PrototypeProvider, usePrototype } from '@/prototype/PrototypeProvider'
import { ToastProvider } from '@/prototype/ToastProvider'
import { routes } from '@/lib/routes'

import {
  PasscodeScreen,
  SignInScreen,
  SplashScreen,
  WalkthroughScreen,
} from '@/screens/onboarding/OnboardingScreens'
import { HomeScreen } from '@/screens/main/HomeScreen'
import {
  CategoriesScreen,
  NotificationsScreen,
  ScanScreen,
  SearchScreen,
} from '@/screens/main/MainScreens'
import {
  PayScreen,
  PendingScreen,
  RequestScreen,
  SavedPaymentsScreen,
  SendScreen,
  TransferScreen,
} from '@/screens/payments/PaymentScreens'
import {
  AddCarScreen,
  AwardsScreen,
  BonusesScreen,
  CarDetailScreen,
  CarsScreen,
  HousesScreen,
  InviteScreen,
} from '@/screens/categories/CategoryScreens'
import {
  AboutScreen,
  AccountScreen,
  DrivingLicenceScreen,
  HelpScreen,
  LanguageScreen,
  QRScreen,
  SecureScreen,
  SettingsScreen,
} from '@/screens/settings/SettingsScreens'
import {
  AddCardScreen,
  CardDetailScreen,
  CardMonitoringScreen,
  CardsScreen,
  EditCardScreen,
} from '@/screens/cards/CardScreens'
import {
  ChangePinScreen,
  PaidServicesScreen,
  SessionsScreen,
  SilentModeScreen,
} from '@/screens/security/SecurityScreens'

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = usePrototype()
  const location = useLocation()

  const publicPaths = [routes.splash, routes.walkthrough, routes.signIn, routes.passcode]
  const isPublic = publicPaths.includes(location.pathname as (typeof publicPaths)[number])

  if (isAuthenticated && isPublic) {
    return <Navigate to={routes.main} replace />
  }

  if (!isAuthenticated && !isPublic) {
    return <Navigate to={routes.splash} replace />
  }

  return <>{children}</>
}

function NotFoundRedirect() {
  const { isAuthenticated } = usePrototype()
  return <Navigate to={isAuthenticated ? routes.main : routes.splash} replace />
}

function PageTransition({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  return (
    <div key={location.pathname} className="page-enter h-full">
      {children}
    </div>
  )
}

export function PrototypeRoutes() {
  return (
    <AuthGuard>
      <PageTransition>
        <Routes>
        <Route path={routes.splash} element={<SplashScreen />} />
        <Route path={routes.walkthrough} element={<WalkthroughScreen />} />
        <Route path={routes.signIn} element={<SignInScreen />} />
        <Route path={routes.passcode} element={<PasscodeScreen />} />
        <Route path={routes.main} element={<HomeScreen />} />
        <Route path={routes.search} element={<SearchScreen />} />
        <Route path={routes.notifications} element={<NotificationsScreen />} />
        <Route path={routes.scan} element={<ScanScreen />} />
        <Route path={routes.categories} element={<CategoriesScreen />} />
        <Route path={routes.pay} element={<PayScreen />} />
        <Route path={routes.send} element={<SendScreen />} />
        <Route path={routes.request} element={<RequestScreen />} />
        <Route path={routes.pending} element={<PendingScreen />} />
        <Route path={routes.savedPayments} element={<SavedPaymentsScreen />} />
        <Route path={routes.transfer} element={<TransferScreen />} />
        <Route path={routes.cars} element={<CarsScreen />} />
        <Route path={routes.addCar} element={<AddCarScreen />} />
        <Route path="/cars/:id" element={<CarDetailScreen />} />
        <Route path={routes.houses} element={<HousesScreen />} />
        <Route path={routes.awards} element={<AwardsScreen />} />
        <Route path={routes.bonuses} element={<BonusesScreen />} />
        <Route path={routes.invite} element={<InviteScreen />} />
        <Route path={routes.settings} element={<SettingsScreen />} />
        <Route path={routes.account} element={<AccountScreen />} />
        <Route path={routes.qr} element={<QRScreen />} />
        <Route path={routes.secure} element={<SecureScreen />} />
        <Route path={routes.help} element={<HelpScreen />} />
        <Route path={routes.language} element={<LanguageScreen />} />
        <Route path={routes.about} element={<AboutScreen />} />
        <Route path={routes.drivingLicence} element={<DrivingLicenceScreen />} />
        <Route path={routes.cards} element={<CardsScreen />} />
        <Route path={routes.addCard} element={<AddCardScreen />} />
        <Route path="/cards/:id" element={<CardDetailScreen />} />
        <Route path={routes.cardMonitoring} element={<CardMonitoringScreen />} />
        <Route path={routes.editCard} element={<EditCardScreen />} />
        <Route path={routes.sessions} element={<SessionsScreen />} />
        <Route path={routes.paidServices} element={<PaidServicesScreen />} />
        <Route path={routes.changePin} element={<ChangePinScreen />} />
        <Route path={routes.silentMode} element={<SilentModeScreen />} />
        <Route path="*" element={<NotFoundRedirect />} />
        </Routes>
      </PageTransition>
    </AuthGuard>
  )
}

export function PrototypeApp() {
  return (
    <PrototypeProvider>
      <DeviceFrame>
        <ToastProvider>
          <div className="relative h-full w-full">
            <PrototypeRoutes />
          </div>
        </ToastProvider>
      </DeviceFrame>
    </PrototypeProvider>
  )
}
