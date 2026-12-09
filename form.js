// LARKFIELD "Book a groom" form.
// Sends each enquiry to the Supabase table "larkfield_enquiries".
// The publishable key is public on purpose: the database only lets it ADD enquiries.

const SUPABASE_URL = "https://dtsqjpmwinlmtzfljufb.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_un8ZXT2z-t9gHLBSqka15w_9bwWonEu";
const TABLE = "larkfield_enquiries";

const SUCCESS_TEXT = "Thank you! Priya will reply to confirm a time.";
const FAILURE_TEXT = "Sorry, that didn't send. Please try again in a moment.";

const form = document.getElementById("enquiry-form");
const statusLine = document.getElementById("enquiry-status");
const button = form.querySelector('button[type="submit"]');
const fields = form.elements;

// The 7 boxes, by the same names as the table's columns.
const TEXT_BOXES = ["name", "email", "phone", "dog_name", "breed", "message"];

function showStatus(text, isOk) {
  statusLine.textContent = text;
  statusLine.className = "enquiry-status " + (isOk ? "is-ok" : "is-error");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (button.disabled) return; // already sending: ignore double clicks

  // Spam guard: robots fill in the hidden box. Pretend it worked, save nothing.
  if (fields.website.value) {
    showStatus(SUCCESS_TEXT, true);
    form.reset();
    return;
  }

  // Boxes with only spaces count as empty: clear them and let the browser say so.
  for (const box of TEXT_BOXES) {
    if (!fields[box].value.trim()) fields[box].value = "";
  }
  if (!form.reportValidity()) return;

  // Build the row. Empty optional boxes are saved as "nothing" (null), not as blank text.
  const row = {};
  for (const box of TEXT_BOXES) {
    row[box] = fields[box].value.trim() || null;
  }
  row.preferred_date = fields.preferred_date.value; // looks like 2026-12-20

  button.disabled = true;
  button.textContent = "Sending...";
  statusLine.textContent = "";

  try {
    const response = await fetch(SUPABASE_URL + "/rest/v1/" + TABLE, {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(row),
    });
    if (response.status === 201) {
      showStatus(SUCCESS_TEXT, true);
      form.reset();
    } else {
      showStatus(FAILURE_TEXT, false);
    }
  } catch (error) {
    showStatus(FAILURE_TEXT, false);
  } finally {
    button.disabled = false;
    button.textContent = "Send enquiry";
  }
});
