export default function Footer() {
  return (
    <footer className="w-full py-stack-lg px-margin-mobile md:px-stack-lg flex flex-col md:flex-row-reverse justify-between items-center text-right bg-surface-container-low border-t border-outline-variant">
      <div className="flex flex-col md:flex-row-reverse items-center gap-8 mb-8 md:mb-0">
        <h2 className="font-urdu-title text-urdu-title text-primary">
          کتاب اور میں
        </h2>
        <div className="flex flex-row-reverse gap-6 flex-wrap justify-center">
          <a
            className="font-urdu-body text-on-surface-variant hover:text-tertiary transition-colors"
            href="#"
          >
            ہمارے بارے میں
          </a>
          <a
            className="font-urdu-body text-on-surface-variant hover:text-tertiary transition-colors"
            href="#"
          >
            اکثر پوچھے گئے سوالات
          </a>
          <a
            className="font-urdu-body text-on-surface-variant hover:text-tertiary transition-colors"
            href="#"
          >
            سوشل میڈیا
          </a>
          <a
            className="font-urdu-body text-on-surface-variant hover:text-tertiary transition-colors"
            href="#"
          >
            کمیونٹی گائیڈ لائنز
          </a>
        </div>
      </div>
      <div className="text-on-surface-variant font-urdu-body">
        © ۲۰۲۶ کتاب اور میں۔ تمام حقوق محفوظ ہیں۔
      </div>
    </footer>
  );
}
