import FrontendLayout from "@/pages/FrontendLayout";

// Shared layout for customer Login + Verify OTP — title + content only
export default function AuthShopShell({ title, subtitle, children, footer }) {
  return (
    <FrontendLayout className="flex min-h-0 flex-1 flex-col">
      <section className="flex flex-1 items-center justify-center py-16 sm:py-20">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <h1 className="text-xl font-semibold text-[#281c20] sm:text-2xl">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-2 text-sm leading-6 text-[#594950]">{subtitle}</p>
            ) : null}
          </div>

          {children}

          {footer ? <div className="mt-8 text-center">{footer}</div> : null}
        </div>
      </section>
    </FrontendLayout>
  );
}
