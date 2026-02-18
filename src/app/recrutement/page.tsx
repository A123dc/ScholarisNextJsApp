"use client";

import React from "react";
import french from "@/i18next/french";
import LandingHeader from '@/components/website/LandingHeader';
import LandingFooter from '@/components/website/LandingFooter';
import ApplicationCards from "@/components/website/Application/ApplicationCards";


const Recruitment: React.FC = () => {
  return (
    <div className="landing-page min-h-screen flex flex-col">
      <LandingHeader />
      
      <main className="flex-grow">
        {/* Banner Section */}
        <section 
          className="relative bg-[#3b2c6a] text-white pt-32 pb-20 md:py-48" 
          style={{ 
            backgroundImage: `url("/images/landingpageimage/group_five_african_college_students_spending_time_together_campus-min.jpg")`, 
            backgroundSize: "cover",
            backgroundPosition: "center"
          }}
        >
          {/* Overlay to ensure text readability */}
          <div className="absolute inset-0 bg-black/60"></div>
          
          <div className="container mx-auto px-4 relative z-10 text-center">
            <h1 className="heading-font text-4xl md:text-6xl font-bold mb-6">
              <span className="text-[#ff9900]">{french.recrutment_title}</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-200 max-w-3xl mx-auto leading-relaxed">
              {french.recrutment_subtitle}
            </p>
          </div>
        </section>

        {/* Jobs Listing Section */}
        <section className="py-20 md:py-32 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="mb-12 text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-[#3b2c6a] mb-4">
                Postes Ouverts
              </h2>
              <p className="text-gray-600">
                Rejoignez une équipe dynamique et contribuez à l&apos;excellence académique.
              </p>
            </div>

            <ApplicationCards />
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
};

export default Recruitment;