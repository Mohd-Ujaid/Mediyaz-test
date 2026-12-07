"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TableSkeletonRows } from "@/components/ui/data-table-skeleton";
import { CustomPagination } from "@/components/ui/custom-pagination";
import {
  CheckCircle2,
  Dna,
  Edit,
  Eye,
  MapPin,
  MoreHorizontal,
  Trash2,
} from "lucide-react";
import { ArtDonorItem, DonorDirectoryMode } from "../constants";

interface DonorDirectoryTableProps {
  mode: DonorDirectoryMode;
  donors: ArtDonorItem[];
  loading: boolean;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onOpenDossier: (donor: ArtDonorItem) => void;
  onOpenEdit: (donor: ArtDonorItem) => void;
  onOpenDelete: (donor: ArtDonorItem) => void;
}

export function DonorDirectoryTable({
  mode,
  donors,
  loading,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onOpenDossier,
  onOpenEdit,
  onOpenDelete,
}: DonorDirectoryTableProps) {
  const displayedDonors =
    mode === "all"
      ? donors.slice((page - 1) * pageSize, page * pageSize)
      : donors;

  return (
    <Card className="rounded-2xl border shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b bg-muted/40 text-muted-foreground font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-4 px-5">Donor Profile</th>
              <th className="py-4 px-4">Gamete Type</th>
              <th className="py-4 px-4">Blood Group</th>
              <th className="py-4 px-4">Age / Height</th>
              <th className="py-4 px-4">Phenotype Traits</th>
              <th className="py-4 px-4">Profession &amp; Degree</th>
              <th className="py-4 px-4">Viral Markers</th>
              <th className="py-4 px-4">ART Compliance</th>
              <th className="py-4 px-4">Status</th>
              <th className="py-4 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {loading ? (
              <TableSkeletonRows columns={10} rows={6} />
            ) : displayedDonors.length === 0 ? (
              <tr>
                <td
                  colSpan={10}
                  className="py-16 text-center text-muted-foreground"
                >
                  <div className="max-w-md mx-auto space-y-3">
                    <p className="text-sm font-semibold text-foreground">
                      {mode === "egg"
                        ? "No egg donors match your filters."
                        : mode === "sperm"
                          ? "No sperm donors match your filters."
                          : "No donors found matching the criteria."}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {mode === "egg"
                        ? 'Click "+ Add Egg Donor" to register a new female donor profile.'
                        : mode === "sperm"
                          ? 'Click "+ Add Sperm Donor" to register a new semen profile.'
                          : 'Click "+ Add Egg Donor" or "+ Add Sperm Donor" to register a profile.'}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              displayedDonors.map((donor) => {
                const isEggRow =
                  mode === "egg" ||
                  (mode === "all" && donor.gameteType === "egg");

                return (
                  <tr
                    key={donor._id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <div>
                        <span className="font-mono font-bold text-foreground text-xs block">
                          {donor.donorCode}
                        </span>
                        {mode !== "all" && (donor.city || donor.state) ? (
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                            <MapPin
                              className={`h-3 w-3 shrink-0 ${
                                isEggRow ? "text-rose-500" : "text-[#285b63]"
                              }`}
                            />
                            <span>
                              {donor.city
                                ? `${donor.city}, ${donor.state}`
                                : donor.state}
                            </span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">
                            {donor.ethnicity} • {donor.ancestryRegion}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          isEggRow
                            ? "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200/60"
                            : "bg-teal-50 text-[#285b63] dark:bg-teal-950/40 dark:text-teal-300 border border-teal-200/60"
                        }`}
                      >
                        {isEggRow ? (
                          <>Egg (Oocyte)</>
                        ) : (
                          <>
                            <Dna className="h-3 w-3 text-[#285b63]" />
                            Sperm (Semen)
                          </>
                        )}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-bold text-foreground bg-muted/60 px-2.5 py-1 rounded-lg border text-xs">
                        {donor.bloodType}
                        {mode !== "all" &&
                          ` ${donor.rhFactor === "Positive" ? "(+)" : "(-)"}`}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-semibold text-foreground">
                        {donor.age} yrs
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {donor.heightFormatted}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="text-foreground font-medium">
                        {donor.skinTone} Complexion
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {donor.hairColor} • {donor.eyeColor} Eyes
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div
                        className="font-semibold text-foreground max-w-[160px] truncate"
                        title={donor.profession}
                      >
                        {donor.profession}
                      </div>
                      <div
                        className="text-[11px] text-muted-foreground max-w-[160px] truncate"
                        title={donor.degree}
                      >
                        {donor.degree}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-200/50">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Non-Reactive
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-mono text-[11px] text-foreground font-semibold">
                        {donor.statutoryCompliance?.registryToken ||
                          "ART Registered"}
                      </div>
                      <div className="text-[10px] text-emerald-600 font-medium">
                        Rule 13 Insured
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold ${
                          donor.availability === "available"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
                            : donor.availability === "quarantine"
                              ? "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800"
                              : "bg-gray-100 text-gray-700 border border-gray-200"
                        }`}
                      >
                        {donor.availability === "available"
                          ? "Available"
                          : donor.availability === "quarantine"
                            ? "Quarantined"
                            : "Allocated"}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 w-8 p-0 rounded-lg text-slate-500 hover:text-foreground hover:bg-slate-100 dark:hover:bg-slate-800"
                                title="Actions"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            }
                          />
                          <DropdownMenuContent
                            align="end"
                            className="w-48 rounded-xl shadow-lg border"
                          >
                            <DropdownMenuItem
                              onClick={() => onOpenDossier(donor)}
                              className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2"
                            >
                              <Eye
                                className={`w-4 h-4 ${
                                  mode === "sperm"
                                    ? "text-teal-600"
                                    : "text-blue-600"
                                }`}
                              />{" "}
                              View Clinical Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => onOpenEdit(donor)}
                              className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2"
                            >
                              <Edit className="w-4 h-4 text-emerald-600" /> Edit
                              Donor
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => onOpenDelete(donor)}
                              className="text-xs font-medium cursor-pointer flex items-center gap-2 py-2 text-rose-600 focus:text-rose-600 focus:bg-rose-50 dark:focus:bg-rose-950/50"
                            >
                              <Trash2 className="w-4 h-4 text-rose-600" />{" "}
                              Delete Donor
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {mode === "all" && !loading && donors.length > 0 && (
        <CustomPagination
          currentPage={page}
          totalPages={Math.ceil(donors.length / pageSize)}
          totalCount={donors.length}
          pageSize={pageSize}
          onPageChange={onPageChange}
          onPageSizeChange={(newSize) => {
            onPageSizeChange(newSize);
            onPageChange(1);
          }}
          itemName="donors"
          loading={loading}
        />
      )}
    </Card>
  );
}
