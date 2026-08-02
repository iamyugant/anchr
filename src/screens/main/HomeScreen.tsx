import { BalanceHeader } from '@/components/fintech/BalanceHeader'
import { BottomNavigation } from '@/components/fintech/BottomNavigation'
import { CardStack } from '@/components/fintech/BankCard'
import { CategoryTiles } from '@/components/fintech/CategoryTiles'
import { PromoBlock } from '@/components/fintech/PromoBlock'
import { QuickActions } from '@/components/fintech/QuickActions'
import { SavedPaymentsHeader } from '@/components/fintech/SavedPaymentsHeader'
import { ServicesRow } from '@/components/fintech/ServicesRow'
import { ScreenBody, ScreenShell } from '@/components/fintech/layout/ScreenShell'

export function HomeScreen() {
  return (
    <ScreenShell variant="fixed" footer={<BottomNavigation />}>
      <ScreenBody className="pb-6">
        <div className="bg-white shadow-[0px_0.6px_0px_0px_#f0f1f2]">
          <BalanceHeader />
          <div className="mt-[13px]">
            <CardStack />
          </div>
          <QuickActions />
        </div>
        <SavedPaymentsHeader />
        <ServicesRow />
        <div className="mt-5">
          <CategoryTiles />
        </div>
        <PromoBlock />
      </ScreenBody>
    </ScreenShell>
  )
}
