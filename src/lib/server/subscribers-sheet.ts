import { randomUUID } from "node:crypto";
import { sheets } from "./google-sheets";

/**
 * The "Subscribers" tab (newsletter), in the same spreadsheet as the orders.
 * The tab is created on the first sign-up. To send a campaign, export the rows
 * whose status is "Subscribed". Columns are found by position, so don't reorder them.
 */
const TAB = "Subscribers";
const COLUMNS = ["Email", "Date", "Status", "Unsubscribe id"];
const ALL = `${TAB}!A2:D`;

type Status = "Subscribed" | "Unsubscribed";
type Subscriber = { email: string; date: string; status: string; id: string; rowNumber: number };

const today = (time?: "short") =>
  new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", ...(time && { timeStyle: time }) });

/** Adds the tab and its headings if they aren't there yet. */
async function ensureTab() {
  const { sheets: tabs } = (await sheets("?fields=sheets.properties.title")) as { sheets: { properties: { title: string } }[] };
  if (tabs.some((t) => t.properties.title === TAB)) return;
  await sheets(":batchUpdate", {
    method: "POST",
    body: JSON.stringify({ requests: [{ addSheet: { properties: { title: TAB, gridProperties: { frozenRowCount: 1 } } } }] }),
  });
  await sheets(`/values/${encodeURIComponent(`${TAB}!A1:D1`)}?valueInputOption=RAW`, {
    method: "PUT",
    body: JSON.stringify({ values: [COLUMNS] }),
  });
}

async function readSubscribers(): Promise<Subscriber[]> {
  const data = (await sheets(`/values/${encodeURIComponent(ALL)}`)) as { values?: string[][] };
  return (data.values ?? []).map(([email = "", date = "", status = "", id = ""], i) => ({ email, date, status, id, rowNumber: i + 2 }));
}

const setStatus = (rowNumber: number, status: Status) =>
  sheets(`/values/${encodeURIComponent(`${TAB}!C${rowNumber}`)}?valueInputOption=RAW`, {
    method: "PUT",
    body: JSON.stringify({ values: [[status]] }),
  });

/**
 * Adds the address, or turns an old one back on. Returns its unsubscribe id, and how many
 * people joined today; null if it was already subscribed.
 */
export async function addSubscriber(email: string) {
  await ensureTab();
  const rows = await readSubscribers();
  const joinedToday = rows.filter((r) => r.date.startsWith(today())).length;
  const existing = rows.find((r) => r.email.toLowerCase() === email);

  if (existing?.status === "Subscribed") return null;
  if (existing?.id) {
    await setStatus(existing.rowNumber, "Subscribed");
    return { id: existing.id, joinedToday };
  }

  const id = randomUUID();
  const status: Status = "Subscribed";
  // RAW: text typed by visitors is never run as a formula.
  await sheets(`/values/${encodeURIComponent(ALL)}:append?valueInputOption=RAW&insertDataOption=OVERWRITE`, {
    method: "POST",
    body: JSON.stringify({ values: [[email, today("short"), status, id]] }),
  });
  return { id, joinedToday };
}

/** False if the id isn't in the sheet. Safe to call twice. */
export async function removeSubscriber(id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return false;
  const row = (await readSubscribers()).find((r) => r.id === id);
  if (!row) return false;
  if (row.status !== "Unsubscribed") await setStatus(row.rowNumber, "Unsubscribed");
  return true;
}
