"use client";

import { PencilIcon, PlusIcon } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import {
  createLinkAction,
  updateLinkAction,
  type LinkActionResult,
} from "./actions";

type EditableLink = {
  id: number;
  originalUrl: string;
  shortCode: string;
  isActive: boolean;
};

type Failure = Extract<LinkActionResult, { success: false }>;

/** Creates a new link, or edits `link` when one is given. */
export function LinkFormDialog({ link }: { link?: EditableLink }) {
  const [open, setOpen] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [pending, startTransition] = useTransition();

  const idPrefix = link ? `link-${link.id}` : "new-link";
  const urlErrors = failure?.fieldErrors?.originalUrl;
  const shortCodeErrors = failure?.fieldErrors?.shortCode;

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) setFailure(null);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values = {
      originalUrl: String(formData.get("originalUrl")),
      shortCode: String(formData.get("shortCode")),
    };

    startTransition(async () => {
      try {
        const result = link
          ? await updateLinkAction({
              ...values,
              id: link.id,
              isActive: formData.has("isActive"),
            })
          : await createLinkAction(values);

        if (!result.success) {
          setFailure(result);
          return;
        }

        setOpen(false);
        toast.add({
          title: link ? "Link updated" : "Link created",
          type: "success",
        });
      } catch {
        setFailure({
          success: false,
          error: "Something went wrong. Please try again.",
        });
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          link ? (
            <Button
              aria-label={`Edit ${link.shortCode}`}
              size="icon-sm"
              variant="ghost"
            />
          ) : (
            <Button />
          )
        }
      >
        {link ? (
          <PencilIcon />
        ) : (
          <>
            <PlusIcon data-icon="inline-start" />
            Create link
          </>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{link ? "Edit link" : "Create link"}</DialogTitle>
          <DialogDescription>
            {link
              ? "Change where this link goes or how it's addressed."
              : "Paste a long URL and give it a short code."}
          </DialogDescription>
        </DialogHeader>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <FieldGroup>
            <Field data-invalid={!!urlErrors}>
              <FieldLabel htmlFor={`${idPrefix}-url`}>
                Destination URL
              </FieldLabel>
              <Input
                aria-invalid={!!urlErrors}
                defaultValue={link?.originalUrl}
                id={`${idPrefix}-url`}
                maxLength={2048}
                name="originalUrl"
                placeholder="https://example.com/a/very/long/path"
                required
                type="url"
              />
              <FieldError errors={urlErrors?.map((message) => ({ message }))} />
            </Field>
            <Field data-invalid={!!shortCodeErrors}>
              <FieldLabel htmlFor={`${idPrefix}-code`}>Short code</FieldLabel>
              <Input
                aria-invalid={!!shortCodeErrors}
                autoComplete="off"
                defaultValue={link?.shortCode}
                id={`${idPrefix}-code`}
                maxLength={32}
                name="shortCode"
                placeholder={link ? undefined : "my-link"}
                required={!!link}
              />
              {!link && (
                <FieldDescription>
                  Optional. Leave blank to generate one.
                </FieldDescription>
              )}
              <FieldError
                errors={shortCodeErrors?.map((message) => ({ message }))}
              />
            </Field>
            {link && (
              <Field orientation="horizontal">
                <FieldLabel htmlFor={`${idPrefix}-active`}>Active</FieldLabel>
                <Switch
                  defaultChecked={link.isActive}
                  id={`${idPrefix}-active`}
                  name="isActive"
                />
              </Field>
            )}
          </FieldGroup>
          {failure && !failure.fieldErrors && (
            <FieldError>{failure.error}</FieldError>
          )}
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button disabled={pending} type="submit">
              {pending && <Spinner data-icon="inline-start" />}
              {link ? "Save changes" : "Create link"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
