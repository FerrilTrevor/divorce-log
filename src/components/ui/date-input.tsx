import * as React from "react"
import { format, parse } from "date-fns"
import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const DateInput = React.forwardRef<
  HTMLInputElement,
  Omit<InputProps, "value" | "onChange"> & {
    value?: Date | string
    onDateChange: (date: Date | undefined) => void
  }
>(({ className, value, onDateChange, ...props }, ref) => {
  const [dateString, setDateString] = React.useState(
    value instanceof Date ? format(value, "MMM d, yyyy") : value || ""
  )

  React.useEffect(() => {
    setDateString(value instanceof Date ? format(value, "MMM d, yyyy") : value || "")
  }, [value])

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target
    setDateString(value)
    const parsedDate = parse(value, "MMM d, yyyy", new Date())
    if (!isNaN(parsedDate.getTime())) {
      onDateChange(parsedDate)
    } else {
      onDateChange(undefined)
    }
  }

  return (
    <input
      type="text"
      className={cn(
        "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      value={dateString}
      onChange={handleDateChange}
      {...props}
    />
  )
})

DateInput.displayName = "DateInput"

export { DateInput }


