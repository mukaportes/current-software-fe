import * as React from "react"
import { cn } from "@/lib/utils"

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "flex flex-col gap-4 rounded-panel shadow-panel border border-border bg-white p-4 sm:p-6",
        className
      )}
      {...props}
    />
  )
}

export { Card }
