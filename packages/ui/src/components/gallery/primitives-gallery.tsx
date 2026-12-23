"use client";

/**
 * Every CLI-generated primitive in one place, for the smoke test and Storybook (not exported).
 * Words come from docs/17 (navigation and status terms) so the Amharic rendering is real text.
 */
import { InboxIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "../ui/alert-dialog";
import { Badge } from "../ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "../ui/breadcrumb";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "../ui/combobox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty";
import { Field, FieldDescription, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "../ui/input-group";
import { Label } from "../ui/label";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "../ui/pagination";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { ScrollArea } from "../ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Separator } from "../ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../ui/sheet";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider,
} from "../ui/sidebar";
import { Skeleton } from "../ui/skeleton";
import { Toaster } from "../ui/sonner";
import { Spinner } from "../ui/spinner";
import { Switch } from "../ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Textarea } from "../ui/textarea";
import { Toggle } from "../ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";

export type GalleryLocale = "en" | "am";

const WORDS = {
  en: { members: "Members", savings: "Savings", loans: "Loans", settings: "Settings", approvals: "Approvals", home: "Home", language: "Language", active: "Active", suspended: "Suspended", draft: "Draft" },
  am: { members: "አባላት", savings: "ቁጠባ", loans: "ብድር", settings: "ቅንብሮች", approvals: "ማጽደቂያዎች", home: "መነሻ", language: "ቋንቋ", active: "ንቁ", suspended: "የታገደ", draft: "ረቂቅ" },
} as const;

export function InputsGroup({ locale }: { locale: GalleryLocale }) {
  const w = WORDS[locale];
  return (
    <div lang={locale} className="flex max-w-md flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button>{w.approvals}</Button>
        <Button variant="secondary">{w.members}</Button>
        <Button variant="outline">{w.savings}</Button>
        <Button variant="ghost">{w.loans}</Button>
        <Button variant="destructive">{w.suspended}</Button>
      </div>
      <Field>
        <FieldLabel htmlFor="g-name">{w.members}</FieldLabel>
        <Input id="g-name" defaultValue="Abebe Kebede" />
        <FieldDescription>{w.active}</FieldDescription>
      </Field>
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>ETB</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label={w.savings} defaultValue="1,250.00" />
      </InputGroup>
      <Textarea aria-label={w.settings} defaultValue={w.draft} />
      <div className="flex items-center gap-2">
        <Checkbox id="g-check" defaultChecked />
        <Label htmlFor="g-check">{w.active}</Label>
      </div>
      <RadioGroup defaultValue="en" aria-label={w.language}>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="en" id="g-en" />
          <Label htmlFor="g-en">English</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="am" id="g-am" />
          <Label htmlFor="g-am">አማርኛ</Label>
        </div>
      </RadioGroup>
      <div className="flex items-center gap-2">
        <Switch id="g-switch" defaultChecked />
        <Label htmlFor="g-switch">{w.active}</Label>
      </div>
      <ToggleGroup defaultValue={["ETHIOPIAN"]} aria-label={w.language}>
        <ToggleGroupItem value="ETHIOPIAN">ዓ.ም.</ToggleGroupItem>
        <ToggleGroupItem value="GREGORIAN">G.C.</ToggleGroupItem>
      </ToggleGroup>
      <Toggle aria-label={w.settings}>{w.settings}</Toggle>
    </div>
  );
}

export const OVERLAYS = ["select", "combobox", "popover", "tooltip", "menu", "dialog", "alertDialog", "sheet"] as const;
export type Overlay = (typeof OVERLAYS)[number];

/** Renders every overlay; `open` picks which ones start open (all, for the smoke test). */
export function OverlaysGroup({ locale, open = OVERLAYS }: { locale: GalleryLocale; open?: readonly Overlay[] }) {
  const w = WORDS[locale];
  const isOpen = (o: Overlay) => open.includes(o);
  const items = [w.members, w.savings, w.loans];
  return (
    <TooltipProvider>
      <div lang={locale} className="flex flex-col gap-4">
        <Select defaultValue={w.members} defaultOpen={isOpen("select")}>
          <SelectTrigger aria-label={w.members}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {items.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Combobox items={items} defaultOpen={isOpen("combobox")}>
          <ComboboxInput aria-label={w.loans} />
          <ComboboxContent>
            <ComboboxEmpty>—</ComboboxEmpty>
            <ComboboxList>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <Popover defaultOpen={isOpen("popover")}>
          <PopoverTrigger render={<Button variant="outline" />}>{w.language}</PopoverTrigger>
          <PopoverContent>{w.settings}</PopoverContent>
        </Popover>
        <Tooltip defaultOpen={isOpen("tooltip")}>
          <TooltipTrigger render={<Button variant="ghost" />}>{w.home}</TooltipTrigger>
          <TooltipContent>{w.home}</TooltipContent>
        </Tooltip>
        <DropdownMenu defaultOpen={isOpen("menu")}>
          <DropdownMenuTrigger render={<Button variant="outline" />}>{w.settings}</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>{w.language}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Dialog defaultOpen={isOpen("dialog")}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{w.approvals}</DialogTitle>
              <DialogDescription>{w.draft}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button>{w.approvals}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <AlertDialog defaultOpen={isOpen("alertDialog")}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{w.suspended}</AlertDialogTitle>
              <AlertDialogDescription>{w.members}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{w.home}</AlertDialogCancel>
              <AlertDialogAction>{w.suspended}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Sheet defaultOpen={isOpen("sheet")}>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>{w.settings}</SheetTitle>
              <SheetDescription>{w.language}</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      </div>
    </TooltipProvider>
  );
}

export function FeedbackGroup({ locale }: { locale: GalleryLocale }) {
  const w = WORDS[locale];
  return (
    <div lang={locale} className="flex max-w-md flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Badge>{w.active}</Badge>
        <Badge variant="secondary">{w.draft}</Badge>
        <Badge variant="outline">{w.loans}</Badge>
        <Badge variant="destructive">{w.suspended}</Badge>
      </div>
      <Alert>
        <AlertTitle>{w.approvals}</AlertTitle>
        <AlertDescription>{w.draft}</AlertDescription>
      </Alert>
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <InboxIcon />
          </EmptyMedia>
          <EmptyTitle>{w.approvals}</EmptyTitle>
          <EmptyDescription>{w.draft}</EmptyDescription>
        </EmptyHeader>
      </Empty>
      <Skeleton className="h-6 w-40" />
      <Spinner aria-label={w.savings} />
      <Toaster />
    </div>
  );
}

export function NavigationGroup({ locale }: { locale: GalleryLocale }) {
  const w = WORDS[locale];
  return (
    <div lang={locale} className="flex flex-col gap-4">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#">{w.home}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{w.members}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Tabs defaultValue="members">
        <TabsList>
          <TabsTrigger value="members">{w.members}</TabsTrigger>
          <TabsTrigger value="savings">{w.savings}</TabsTrigger>
        </TabsList>
        <TabsContent value="members">{w.members}</TabsContent>
        <TabsContent value="savings">{w.savings}</TabsContent>
      </Tabs>
      <Separator />
      <ScrollArea className="h-24 w-64 rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{w.members}</TableHead>
              <TableHead className="text-right">{w.savings}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Abebe Kebede</TableCell>
              <TableCell className="text-right tabular-nums">1,250.00</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Almaz Tesfaye</TableCell>
              <TableCell className="text-right tabular-nums">980.50</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </ScrollArea>
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="#" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#" isActive>
              1
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="#" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <SidebarProvider>
        <Sidebar collapsible="none">
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu>
                {[w.home, w.members, w.settings].map((label) => (
                  <SidebarMenuItem key={label}>
                    <SidebarMenuButton>{label}</SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </div>
  );
}
