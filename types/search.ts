export type LocalizedMuseum = { name: string; about: string; type?: string }
export type LocalizedArtifact = { name: string; about: string; objectType?: string }
export type Museum = { _id: string; ar: LocalizedMuseum; en: LocalizedMuseum; pics?: string[]; score?: number }
export type Artifact = { _id: string; ar: LocalizedArtifact; en: LocalizedArtifact; pics?: string[]; score?: number }
export type SearchResponse = { success: boolean; data: { museums: Museum[]; artifacts: Artifact[] } }
export type MixedResult = { kind: "museum"; item: Museum } | { kind: "artifact"; item: Artifact }
