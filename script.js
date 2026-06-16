const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const year = document.querySelector("[data-year]");
const registrationForms = document.querySelectorAll("[data-registration-form]");

const SUPABASE_URL = "https://qtztevveumrnxqnuukhh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_106zFWMhRLkaYAp7nelq0w_vDWn1ojM";

const updateHeader = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 20);
};

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

if (year) {
  year.textContent = new Date().getFullYear();
}

navToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  document.body.classList.toggle("nav-open", isOpen);
  header.classList.toggle("nav-active", isOpen);
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
    header.classList.remove("nav-active");
  });
});

const saveRegistration = async (table, payload) => {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Unable to save registration");
  }
};

registrationForms.forEach((form) => {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const status = form.querySelector("[data-form-status]");
    const button = form.querySelector("button[type='submit']");
    const formType = form.dataset.registrationForm;
    const formData = new FormData(form);

    status.classList.remove("is-error");
    status.textContent = "Saving registration...";
    button.disabled = true;

    try {
      if (formType === "corporate") {
        await saveRegistration("corporate_registrations", {
          company_name: formData.get("Company Name"),
          contact_person: formData.get("Contact Person"),
          email_or_phone: formData.get("Email or Phone"),
          csr_requirement: formData.get("CSR Requirement"),
        });
      }

      if (formType === "ngo") {
        await saveRegistration("ngo_registrations", {
          ngo_name: formData.get("NGO Name"),
          contact_person: formData.get("Contact Person"),
          email_or_phone: formData.get("Email or Phone"),
          project_or_focus_area: formData.get("Project or Focus Area"),
        });
      }

      status.textContent = "Saved. Sending email notification...";
      HTMLFormElement.prototype.submit.call(form);
    } catch (error) {
      status.textContent = "Registration could not be saved. Please try again or contact us on WhatsApp.";
      status.classList.add("is-error");
      button.disabled = false;
    }
  });
});
