import { auth } from "@clerk/nextjs/server";
import { Link2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getLinksByUserId } from "@/data/links";
import { DeleteLinkDialog } from "./delete-link-dialog";
import { LinkFormDialog } from "./link-form-dialog";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

function StatusBadge({
  isActive,
  expiresAt,
}: {
  isActive: boolean;
  expiresAt: Date | null;
}) {
  if (!isActive) return <Badge variant="outline">Inactive</Badge>;
  if (expiresAt && expiresAt <= new Date()) {
    return <Badge variant="destructive">Expired</Badge>;
  }
  return <Badge variant="secondary">Active</Badge>;
}

export default async function DashboardPage() {
  const { userId } = await auth.protect();
  const links = await getLinksByUserId(userId);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <LinkFormDialog />
      </div>

      {links.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Link2 />
            </EmptyMedia>
            <EmptyTitle>No links yet</EmptyTitle>
            <EmptyDescription>
              Create your first short link to see it here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Your links</CardTitle>
            <CardDescription>
              {links.length} {links.length === 1 ? "link" : "links"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Short code</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {links.map((link) => (
                  <TableRow key={link.id}>
                    <TableCell className="font-medium">
                      {link.shortCode}
                    </TableCell>
                    <TableCell>
                      <a
                        className="block max-w-48 truncate underline-offset-4 hover:underline sm:max-w-xs"
                        href={link.originalUrl}
                        rel="noopener noreferrer"
                        target="_blank"
                        title={link.originalUrl}
                      >
                        {link.originalUrl}
                      </a>
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        expiresAt={link.expiresAt}
                        isActive={link.isActive}
                      />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {dateFormatter.format(link.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <LinkFormDialog
                          link={{
                            id: link.id,
                            originalUrl: link.originalUrl,
                            shortCode: link.shortCode,
                            isActive: link.isActive,
                          }}
                        />
                        <DeleteLinkDialog
                          link={{ id: link.id, shortCode: link.shortCode }}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
