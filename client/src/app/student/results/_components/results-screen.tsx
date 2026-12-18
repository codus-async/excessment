"use client";

import { useState } from "react";
import { PublishedResults } from "./published-results";
import { ResultsHeader } from "./results-header";
import { UnpublishedResults } from "./unpublished-results";

export function ResultsScreen() {
  const [isPublished, setIsPublished] = useState(true);
  const [selectedTerm, setSelectedTerm] = useState("Term 1 (Year 2)");
  const [showSelectedTerm, setShowSelectedTerm] = useState(false);

  function handleTermChange(term: string) {
    setSelectedTerm(term);
    setShowSelectedTerm(true);
  }

  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-lg">
      <ResultsHeader
        isPublished={isPublished}
        selectedTerm={selectedTerm}
        showSelectedTerm={showSelectedTerm}
        onPublicationChange={setIsPublished}
        onTermChange={handleTermChange}
      />
      {isPublished ? (
        <PublishedResults />
      ) : (
        <UnpublishedResults term={selectedTerm} />
      )}
    </div>
  );
}
