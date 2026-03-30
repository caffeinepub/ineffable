import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Mood {
    userName: string;
    userId: Principal;
    emoji: string;
    updatedAt: bigint;
    moodLabel: string;
}
export interface MissYouEvent {
    userName: string;
    userId: Principal;
    timestamp: bigint;
}
export interface UserProfile {
    name: string;
}
export interface Photo {
    id: string;
    uploaderName: string;
    blob: ExternalBlob;
    caption: string;
    uploadedAt: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addPhoto(blob: ExternalBlob, caption: string): Promise<string>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllDisplayNames(): Promise<Array<[Principal, string]>>;
    getAllMoods(): Promise<Array<Mood>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCountdownDate(): Promise<string | null>;
    getDisplayName(user: Principal): Promise<string>;
    getMissYouEvents(): Promise<Array<MissYouEvent>>;
    getMood(user: Principal): Promise<Mood | null>;
    getMyDisplayName(): Promise<string>;
    getPhotos(): Promise<Array<Photo>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    logMissYou(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setCountdownDate(date: string): Promise<void>;
    setDisplayName(name: string): Promise<void>;
    setMood(emoji: string, moodLabel: string): Promise<void>;
}
