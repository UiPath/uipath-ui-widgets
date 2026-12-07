/* Compile-time checks: `tsc --noEmit` (npm run lint) enforces the
   `@ts-expect-error` lines; vitest only runs the `expectTypeOf` assertions. */
import type {
  ClassificationResultOf,
  DocTypesOf,
  IClassifierResultDTO,
  IXPClassificationResult,
  IXPClassificationTaxonomy,
} from "@uipath/du-classification-station-wc";
import { describe, expectTypeOf, it } from "vitest";
import type { ProcessedDocument } from "../processedDocument/types";
import type {
  ClassificationFormProps,
  ClassificationStationProps,
  CsDocumentArtifactsOf,
  CsSaveClassificationAsDraftRequest,
  CsSaveClassificationRequest,
} from "../types";
import { useClassificationProcessedDocumentArtifacts } from "../useClassificationProcessedDocumentArtifacts";

type Submit<P> = NonNullable<P extends { onSubmit?: infer F } ? F : never>;

describe("the representation generic", () => {
  it("defaults to Document Understanding", () => {
    expectTypeOf<
      Parameters<Submit<ClassificationStationProps>>[0]
    >().toEqualTypeOf<CsSaveClassificationRequest<"du">>();
    expectTypeOf<CsSaveClassificationRequest["classification"]>().toEqualTypeOf<
      ClassificationResultOf<"du">
    >();
    expectTypeOf<NonNullable<ClassificationStationProps["onResultChanged"]>>()
      .parameter(0)
      .toEqualTypeOf<IClassifierResultDTO>();
  });

  it("types an IXP station's requests and result as IXP", () => {
    expectTypeOf<
      CsSaveClassificationRequest<"ixp">["classification"]
    >().toEqualTypeOf<IXPClassificationResult>();
    expectTypeOf<
      CsSaveClassificationAsDraftRequest<"ixp">["classification"]
    >().toEqualTypeOf<IXPClassificationResult>();
    expectTypeOf<
      Parameters<Submit<ClassificationFormProps<"ixp">>>[0]
    >().toEqualTypeOf<CsSaveClassificationRequest<"ixp">>();
    expectTypeOf<
      NonNullable<ClassificationStationProps<"ixp">["onResultChanged"]>
    >()
      .parameter(0)
      .toEqualTypeOf<IXPClassificationResult>();
  });

  it("types an IXP station's artifacts as a taxonomy and an IXP result", () => {
    expectTypeOf<
      CsDocumentArtifactsOf<"ixp">["docTypes"]
    >().toEqualTypeOf<IXPClassificationTaxonomy>();
    expectTypeOf<
      DocTypesOf<"ixp">
    >().toEqualTypeOf<IXPClassificationTaxonomy>();
    expectTypeOf<
      CsDocumentArtifactsOf<"ixp">["classificationResults"]
    >().toEqualTypeOf<IXPClassificationResult>();
  });

  it("takes each payload only on its own representation", () => {
    expectTypeOf<
      ClassificationStationProps<"ixp">["processedDocument"]
    >().toEqualTypeOf<ProcessedDocument | undefined>();
    expectTypeOf<
      ClassificationStationProps["processedDocument"]
    >().toEqualTypeOf<undefined>();
    expectTypeOf<
      ClassificationStationProps<"ixp">["data"]
    >().toEqualTypeOf<undefined>();

    const pd = {} as ProcessedDocument;
    // @ts-expect-error a DU station does not take a ProcessedDocument
    const du: ClassificationStationProps = { processedDocument: pd };
    const ixp: ClassificationStationProps<"ixp"> = { processedDocument: pd };
    void du;
    void ixp;
  });

  it("gives the ProcessedDocument hook IXP artifacts", () => {
    expectTypeOf(useClassificationProcessedDocumentArtifacts)
      .returns.toHaveProperty("artifacts")
      .toEqualTypeOf<CsDocumentArtifactsOf<"ixp"> | null>();
  });
});
