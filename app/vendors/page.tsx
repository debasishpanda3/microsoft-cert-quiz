/**
 * app/vendors/page.tsx
 *
 * Vendor catalog (Server Component): every certification vendor with its exam count, linking to
 * the quizzes available here and offering a "Request this exam" action for the rest.
 */
import { getVendorEntries } from '@/lib/vendors';
import { pageMetadata } from '@/lib/seo';
import { VendorCatalog } from '@/components/vendors/VendorCatalog';

export const metadata = pageMetadata(
  'Certification Vendors',
  'Browse every certification vendor and exam count, see which vendors have practice quizzes on CertQuiz.ai, and request the ones you need.',
  '/vendors',
);

export default function VendorsPage() {
  const vendors = getVendorEntries().map((v) => ({
    name: v.name,
    examCount: v.examCount,
    exams: v.exams.map((e) => ({ id: e.id, code: e.code, title: e.title, quizHref: e.quizHref })),
  }));
  const available = vendors.filter((v) => v.exams.length > 0).length;

  return (
    <div className="min-h-screen bg-nf-bg px-[4%] py-10 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-center text-3xl font-black text-white">Certification Vendors</h1>
        <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-slate-400">
          {vendors.length} vendors, {available} with practice quizzes here. Don&apos;t see yours? Request it and
          we&apos;ll consider adding it.
        </p>
        <div className="mt-8">
          <VendorCatalog vendors={vendors} />
        </div>
      </div>
    </div>
  );
}
