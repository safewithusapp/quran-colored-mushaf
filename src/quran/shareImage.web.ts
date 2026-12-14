/**
 * 🖼️ shareImage (الويب)
 * لو المتصفح يدعم مشاركة الملفات تنفتح قائمة المشاركة، وإلا تنزل الصورة على الجهاز
 */
export async function shareVerseImage(fileName: string, dataUrl: string): Promise<void> {
  const blob = await (await fetch(dataUrl)).blob();
  const file = new File([blob], fileName, { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file] });
      return;
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return; // المستخدم سكّر القائمة
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
