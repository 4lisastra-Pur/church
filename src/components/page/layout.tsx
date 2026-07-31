export const Layout = ({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) => {
  return (
    <main
      className={`m-2 rounded-xl border-2 border-gray-200 bg-gray-100 h-[calc(100vh-1rem)] p-2 ${className}`}
    >
      {children}
    </main>
  )
}
