// Opens the WizTec enquiry form (components/WizTecEnquiry.jsx, shown on /wiztec). `where` is the button's place on the page.
export const openWizTecEnquiry = (where) => window.dispatchEvent(new CustomEvent('open-wiztec-enquiry', { detail: { where } }))
