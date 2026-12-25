"use client";

export function LanguageSelector() {
  const locale = process.env.NEXT_PUBLIC_UI_LOCALE === "el" ? "el" : "en";
  return (
    <div className="fixed bottom-3 right-3 z-50 rounded-md border bg-background px-2 py-1 text-xs shadow-sm">
      <a className="mr-2 underline" href="https://github.com/Ilias1988/ARTEX-en-el" target="_blank" rel="noreferrer">{locale === "el" ? "Πηγαίος κώδικας" : "Source code"}</a>
      <label htmlFor="ui-language" className="sr-only">Language / Γλώσσα</label>
      <select id="ui-language" aria-label="Language / Γλώσσα" value={locale}
        className="bg-background text-foreground"
        onChange={(event) => {
          document.cookie = `artex_locale=${event.target.value}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
          window.location.reload();
        }}>
        <option value="en">English</option>
        <option value="el">Ελληνικά</option>
      </select>
    </div>
  );
}
