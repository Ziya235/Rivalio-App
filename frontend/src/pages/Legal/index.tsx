import { LegalPage } from './LegalPage'
import { PRIVACY_POLICY } from './privacy'
import { TERMS_OF_USE } from './terms'

export function PrivacyPage() {
  return <LegalPage doc={PRIVACY_POLICY} />
}

export function TermsPage() {
  return <LegalPage doc={TERMS_OF_USE} />
}
