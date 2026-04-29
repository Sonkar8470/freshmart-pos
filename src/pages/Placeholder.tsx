import { Card, CardContent } from "@/components/ui/card";
import { Construction } from "lucide-react";

interface Props {
  title: string;
  description: string;
}

export default function Placeholder({ title, description }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-foreground md:text-4xl">{title}</h1>
        <p className="mt-1 text-muted-foreground">{description}</p>
      </div>
      <Card className="border-dashed border-2 shadow-none bg-transparent">
        <CardContent className="flex flex-col items-center justify-center gap-3 py-20 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Construction className="h-6 w-6" />
          </div>
          <p className="font-display text-xl text-foreground">Coming up next</p>
          <p className="max-w-md text-sm text-muted-foreground">
            This module is part of the FreshMart roadmap. Tell me what to build here next and I'll wire it up.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
