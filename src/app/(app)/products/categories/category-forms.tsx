"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { saveCategory, saveSubcategory } from "../actions";

export function CategoryForms({ categories }: { categories: { id: string; name: string }[] }) {
  const [catState, catAction, catPending] = useActionState(saveCategory, {});
  const [subState, subAction, subPending] = useActionState(saveSubcategory, {});
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle>Шинэ ангилал</CardTitle></CardHeader>
        <CardContent>
          <form action={catAction} className="space-y-3">
            <div>
              <Label>Нэр</Label>
              <Input name="name" placeholder="Жишээ: Эд хөрөнгийн даатгал" required />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isVehicle" className="h-4 w-4 accent-brand-600" />
              Тээврийн хэрэгслийн ангилал
            </label>
            {catState.error && <p className="text-sm text-red-600">{catState.error}</p>}
            <Button type="submit" disabled={catPending}>Нэмэх</Button>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Шинэ дэд ангилал</CardTitle></CardHeader>
        <CardContent>
          <form action={subAction} className="space-y-3">
            <div>
              <Label>Ангилал</Label>
              <Select name="categoryId" required>
                <option value="">— Сонгох —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            <div>
              <Label>Нэр</Label>
              <Input name="name" placeholder="Жишээ: Орон сууц" required />
            </div>
            {subState.error && <p className="text-sm text-red-600">{subState.error}</p>}
            <Button type="submit" disabled={subPending}>Нэмэх</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
