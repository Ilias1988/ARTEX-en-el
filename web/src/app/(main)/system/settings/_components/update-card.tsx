"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
export function UpdateCard() {
  const greek = process.env.NEXT_PUBLIC_UI_LOCALE === "el";
  return <Card>
    <CardHeader><CardTitle>{greek ? "Έκδοση και ενημερώσεις" : "Version and updates"}</CardTitle>
      <CardDescription>ARTEX · Ilias1988 · 0.3.15-ilias</CardDescription></CardHeader>
    <CardContent className="space-y-3 text-sm">
      <p>{greek ? "Αυτή η ανεπίσημη έκδοση ενημερώνεται με έλεγχο και επαναμεταγλώττιση του πηγαίου κώδικα. Οι αυτόματες ενημερώσεις binary και η επαναφορά παλαιών binaries έχουν απενεργοποιηθεί." : "This unofficial fork is updated by reviewing and rebuilding source. Automatic binary updates and binary rollback are disabled."}</p>
      <p>{greek ? "Κράτησε αντίγραφο της βάσης πριν από αναβάθμιση. Αρχικός δημιουργός: Autumn-27. Άδεια: AGPL-3.0." : "Back up the database before upgrading. Original author: Autumn-27. License: AGPL-3.0."}</p>
    </CardContent>
  </Card>;
}
