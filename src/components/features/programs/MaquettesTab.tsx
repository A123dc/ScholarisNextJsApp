'use client'

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Plus,
  Search,
} from "lucide-react";
import MaquetteCard from "@/components/cards/MaquetteCard";
import { ICreateCurriculum, ICurriculumDetail } from "@/types/programTypes";
import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { createCurriculum } from "@/actions/programsAction";
import { showToast } from "@/components/ui/showToast";
import { DialogCreateCurriculum } from "./Modal/DialogCreateCurriculum";
import ContentLayout from "@/layout/ContentLayout";
import MaquetteCardSkeleton from "./MaquetteCardSkeleton";
import Pagination from "@/components/tables/Pagination";

type MyComponentProps = {
  curriculumList: ICurriculumDetail[];
  refresh: () => void;
  isLoading: boolean;

};

const PAGE_SIZE = 6;

const MaquettesTab = ({curriculumList, refresh, isLoading}: MyComponentProps) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // ---- Curriculum ----
  const [isCreateCurriculumDialogOpen, setIsCreateCurriculumDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(() => {
    const p = parseInt(searchParams.get('page') ?? '1', 10);
    return Number.isFinite(p) && p > 0 ? p : 1;
  });

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(page));
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleCreateCurriculum = async (curriculum: ICreateCurriculum) => {
    const result = await createCurriculum(curriculum);
    console.log("Create curriculum result:", result);

    if (result.code === 'success') {
      showToast({
          variant: "success-solid",
          message: 'Curriculum créé avec succès',
          description: `${curriculum.curriculum_name} a été ajouté.`,
          position: 'top-center',
      })
      refresh()
      return true;
    } else {
      if(result.code === '500'){
        showToast({
          variant: "error-solid",
          message: "Il existe deja un curriculum avec ce code",
          description: "Veuillez vérifier le code du curriculum et réessayer.",
          position: 'top-center',
        })
      }
      return false;
    }
  }

  // Filtrer les curriculums par nom de programme
  const filteredCurriculums = useMemo(() => {
    if (!searchTerm.trim()) return curriculumList;

    return curriculumList.filter((curric) => {
      const programName = curric.program.program_name.toLowerCase();
      const curriculumName = curric.curriculum_name.toLowerCase();
      const search = searchTerm.toLowerCase();

      return programName.includes(search) || curriculumName.includes(search);
    });
  }, [curriculumList, searchTerm]);

  // Réinitialiser la page lors d'un changement de recherche
  useEffect(() => {
    setCurrentPage(1);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [searchTerm]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredCurriculums.length / PAGE_SIZE));
  const paginatedCurriculums = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredCurriculums.slice(start, start + PAGE_SIZE);
  }, [filteredCurriculums, currentPage]);

  return (
    <div>
      <ContentLayout
        title={`Maquettes de formation`}
        description="Liste détaillée des maquettes de formation jusqu'aux UE"
        actions = {
          <Button
            variant={"info"}
            onClick={() => {setIsCreateCurriculumDialogOpen(true)}}
          >
            <Plus className="h-4 w-4 mr-2" />
            Ajouter une maquette
          </Button>
        }
      >
        {/* Barre de recherche */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Rechercher par nom de programme ou maquette..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4"
            />
          </div>
          {searchTerm && (
            <p className="text-sm text-gray-500 mt-2">
              {filteredCurriculums.length} résultat{filteredCurriculums.length > 1 ? 's' : ''} trouvé{filteredCurriculums.length > 1 ? 's' : ''}
            </p>
          )}
        </div>

        <div className="space-y-3">
          {
            isLoading ? <>
              <MaquetteCardSkeleton />
              <MaquetteCardSkeleton />
              <MaquetteCardSkeleton />
              <MaquetteCardSkeleton />
              <MaquetteCardSkeleton />
            </>
            : filteredCurriculums.length > 0 ? (
              <>
                {paginatedCurriculums.map(curric => (
                  <MaquetteCard
                    key={curric.curriculum_code}
                    curriculum={curric}
                    refresh={refresh}
                    programName={curric.program.program_name}
                    isLoading={isLoading}
                  />
                ))}
                {totalPages > 1 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 mt-4 border-t border-slate-200">
                    <p className="text-sm text-muted-foreground">
                      Maquettes {((currentPage - 1) * PAGE_SIZE) + 1}-{Math.min(currentPage * PAGE_SIZE, filteredCurriculums.length)} sur {filteredCurriculums.length}
                    </p>
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={handlePageChange}
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <Search className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Aucun résultat trouvé
                </h3>
                <p className="text-gray-500">
                  Aucune maquette ne correspond à votre recherche &quot;{searchTerm}&quot;
                </p>
              </div>
            )
          }
        </div>
      </ContentLayout>

      <DialogCreateCurriculum
        onOpenChange={setIsCreateCurriculumDialogOpen}
        onSave={handleCreateCurriculum}
        open={isCreateCurriculumDialogOpen}

      />
    </div>
  )
}

export default MaquettesTab