"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { usePublicJobOffers } from "@/hooks/feature/websitepage/usePublicApplicationData";
import Badge from "@/components/custom-ui/Badge"; // <-- use your custom Badge
import { CalendarDays } from "lucide-react"; 

const ApplicationCards: React.FC = () => {
  const params = useParams();
  const recrutementId = params["recrutement-id"];
  const { offers, isLoading, error } = usePublicJobOffers({});

  if (isLoading) return <div className="text-center py-20">Chargement...</div>;
  if (error) return <div className="text-center text-red-500 py-20">{error}</div>;

  const jobList = Array.isArray(offers?.body) ? offers.body : [];
  const activeJobs = jobList.filter((poste: any) => poste.offer_status === "ACTIVE");

  if (jobList.length === 0) {
    return (
      <div className="text-center py-10 text-gray-500 italic">
        Aucune offre d'emploi disponible pour le moment.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {activeJobs.map((poste: any) => (
        <div
          key={poste.offer_code}
          className="bg-white rounded-3xl shadow-lg p-8 flex flex-col justify-between border border-gray-50"
        >
          <div>
            <div className="flex justify-between items-start mb-4">
              {/* Title + Contract Type */}
              <div className="flex items-center gap-3 flex-wrap">
                <h3 className="heading-font text-xl font-bold text-[#3b2c6a]">
                  {poste.job_title}
                </h3>

                {/* Contract Type Badge */}
                <Badge
                  value={poste.contract_type_code} // <-- dynamically set color based on value
                  label={poste.contract_type_code}
                  size="sm"
                />
              </div>

              {/* Offer Status Badge */}
              <div className="flex items-center">
                <Badge
                  value={poste.offer_status} // <-- dynamically set color based on value
                  label={poste.offer_status}
                  size="sm"
                />
              </div>
            </div>

            {/* Job Description */}
            <p className="text-gray-600 mb-6 line-clamp-3">{poste.job_description}</p>

            {/* Metadata Row */}
            <div className="flex items-center justify-between mb-8">
              {/* Published at */}
              <div className="flex items-center gap-2 text-gray-400">
                <span className="text-[12px] text-gray-400">Publié le</span>
                <CalendarDays size={14} />
                <span className="text-xs font-medium">
                  {poste.published_at
                    ? new Date(poste.published_at).toLocaleDateString("fr-FR")
                    : "N/A"}
                </span>
              </div>

              {/* Deadline */}
              <div className="flex items-center gap-2 text-gray-400">
                <span className="text-[12px] text-gray-400">Date limite</span>
                <CalendarDays size={14} />
                <span className="text-xs font-medium">
                  {poste.deadline
                    ? new Date(poste.deadline).toLocaleDateString("fr-FR")
                    : "N/A"}
                </span>
              </div>
            </div>
          </div>

          <Link
            href={`/recrutement/${poste.offer_code}`}
            className="inline-block bg-[#3b2c6a] hover:bg-[#2a2251] text-white font-bold py-3 px-6 rounded-full text-center transition-all shadow-md hover:shadow-lg active:scale-95"
          >
            Postuler
          </Link>
        </div>
      ))}
    </div>
  );
};

export default ApplicationCards;
