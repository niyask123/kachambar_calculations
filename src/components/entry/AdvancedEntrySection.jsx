import {
  CogsForm,
  OnlinePlatformForm,
  WastageForm,
  MenuItemsForm,
  PurchasesForm,
  InventoryForm,
} from '../forms/advanced/AdvancedForms'
import StaffExtrasForm from '../forms/StaffExtrasForm'

export default function AdvancedEntrySection() {
  return (
    <div className="space-y-6">
      <OnlinePlatformForm />
      <CogsForm />
      <StaffExtrasForm />
      <WastageForm />
      <MenuItemsForm />
      <PurchasesForm />
      <InventoryForm />
    </div>
  )
}
