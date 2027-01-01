// "How to use" video on the home page: a screen recording of the live site with the demo accounts
// (captions are in the picture, Bangla with English). Re-record when the main screens change.
const STEPS = [
  "হোম পেজ, অ্যান্ড্রয়েড অ্যাপ ও লগইন ছাড়া এআই সহায়ক",
  "ডেমো অ্যাকাউন্টে এক ক্লিকে লগইন",
  "অভিভাবক: সন্তানদের বকেয়া ও ফলাফল সহায়কের কাছে জানা",
  "শিক্ষক বা অফিসকে প্রশ্ন পাঠানো",
  "প্রধান শিক্ষকের ড্যাশবোর্ড ও বাকি অনুমোদন",
];

export function TutorialVideo() {
  return (
    <section aria-labelledby="tutorial-title" className="mx-auto max-w-6xl px-4 pb-16">
      <h2 id="tutorial-title" className="text-2xl font-semibold text-slate-900">
        কীভাবে ব্যবহার করবেন
      </h2>
      <p className="mt-1 text-sm text-slate-600">দেড় মিনিটের ভিডিওতে পুরো সিস্টেমটা একবার ঘুরে দেখুন।</p>
      <div className="mt-4 grid gap-6 md:grid-cols-3">
        <video
          controls
          playsInline
          preload="none"
          poster="/videos/tutorial-poster.jpg"
          aria-label="স্কুল ERP ব্যবহারের ভিডিও নির্দেশিকা"
          className="w-full rounded-xl border bg-slate-900 shadow-sm md:col-span-2"
        >
          <source src="/videos/tutorial.mp4" type="video/mp4" />
          আপনার ব্রাউজার ভিডিও চালাতে পারছে না। <a href="/videos/tutorial.mp4">ভিডিওটি ডাউনলোড করুন</a>।
        </video>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
          {STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
