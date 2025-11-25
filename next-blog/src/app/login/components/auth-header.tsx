import {
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface AuthHeaderProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export default function AuthHeader({
  icon: Icon,
  title,
  description,
}: AuthHeaderProps) {
  return (
    <CardHeader className="space-y-1 text-center">
      <div className="flex justify-center mb-4">
        <div className="h-16 w-16 rounded-full bg-primary flex items-center justify-center">
          <Icon className="h-8 w-8 text-primary-foreground" />
        </div>
      </div>
      <CardTitle className="text-2xl font-bold">{title}</CardTitle>
      <CardDescription>{description}</CardDescription>
    </CardHeader>
  );
}

