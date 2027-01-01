# שמירת היומן
הטבלה `chazal_journal` בפרויקט cultura-GH, מיגרציה `chazal_journal`.
RLS פעיל בלי מדיניות: אין גישה ישירה לטבלה.
קריאה וכתיבה רק דרך `chazal_load(p_key)` ו-`chazal_save(p_key, p_data)`, עם קוד יומן של 64 תווים.
במסד נשמר רק ה-sha256 של הקוד. `chazal_save` בודקת מבנה וגודל ומגבילה קצב.
