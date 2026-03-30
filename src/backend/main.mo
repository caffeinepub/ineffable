import Map "mo:core/Map";
import List "mo:core/List";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Time "mo:core/Time";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

actor {
  // =========================
  // Types, States, and Modules
  // =========================

  // User Profile (required by frontend)
  public type UserProfile = {
    name : Text;
  };

  // Photo metadata
  type Photo = {
    id : Text;
    blob : Storage.ExternalBlob;
    caption : Text;
    uploadedAt : Int;
    uploaderName : Text;
  };

  module Photo {
    public func compare(photo1 : Photo, photo2 : Photo) : Order.Order {
      switch (Text.compare(photo1.id, photo2.id)) {
        case (#equal) { Int.compare(photo1.uploadedAt, photo2.uploadedAt) };
        case (order) { order };
      };
    };

    public func compareByDateDesc(photo1 : Photo, photo2 : Photo) : Order.Order {
      Int.compare(photo2.uploadedAt, photo1.uploadedAt);
    };
  };

  // Mood Tracking
  type Mood = {
    userId : Principal;
    userName : Text;
    emoji : Text;
    moodLabel : Text;
    updatedAt : Int;
  };

  module Mood {
    public func compare(mood1 : Mood, mood2 : Mood) : Order.Order {
      Int.compare(mood2.updatedAt, mood1.updatedAt);
    };
  };

  // Miss You Event
  type MissYouEvent = {
    userId : Principal;
    userName : Text;
    timestamp : Int;
  };

  module MissYouEvent {
    public func compare(event1 : MissYouEvent, event2 : MissYouEvent) : Order.Order {
      switch (Principal.compare(event1.userId, event2.userId)) {
        case (#equal) { Int.compare(event2.timestamp, event1.timestamp) };
        case (order) { order };
      };
    };
  };

  // User Display Name
  type UserName = Text;

  // Application States
  var countdownDate : ?Text = null;
  let photos = Map.empty<Text, Photo>();
  let moods = Map.empty<Principal, Mood>();
  let userNames = Map.empty<Principal, UserName>();
  let missYouEvents = List.empty<MissYouEvent>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // ===============
  // Mixins & Modules
  // ===============

  // Initialize the user system state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // File Storage
  include MixinStorage();

  // ===================
  // User Profile Management (Required by Frontend)
  // ===================

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };

    if (profile.name.size() > 50) {
      Runtime.trap("Profile name must be 50 characters or less");
    };

    userProfiles.add(caller, profile);
    // Also sync with display name for consistency
    userNames.add(caller, profile.name);
  };

  // =============
  // Photo Gallery
  // =============

  public shared ({ caller }) func addPhoto(blob : Storage.ExternalBlob, caption : Text) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add photos");
    };

    if (caption.size() > 200) {
      Runtime.trap("Caption too long");
    };

    let photoId = caption; // Use the caption directly as the photo ID
    let newPhoto = {
      id = photoId;
      blob;
      caption;
      uploadedAt = Time.now();
      uploaderName = getDisplayNameInternal(caller);
    };

    photos.add(photoId, newPhoto);
    photoId;
  };

  public query ({ caller }) func getPhotos() : async [Photo] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view photos");
    };
    photos.values().toArray().sort(Photo.compareByDateDesc);
  };

  // ============
  // Moods
  // ============

  public shared ({ caller }) func setMood(emoji : Text, moodLabel : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can set mood");
    };

    if (moodLabel.size() > 100) {
      Runtime.trap("Label too long");
    };

    let userName = getDisplayNameInternal(caller);
    let mood : Mood = {
      userId = caller;
      userName;
      emoji;
      moodLabel;
      updatedAt = Time.now();
    };

    moods.add(caller, mood);
  };

  public query ({ caller }) func getAllMoods() : async [Mood] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view moods");
    };
    moods.values().toArray().sort();
  };

  public query ({ caller }) func getMood(user : Principal) : async ?Mood {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view moods");
    };
    moods.get(user);
  };

  // ================
  // Miss You Events
  // ================

  public shared ({ caller }) func logMissYou() : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can log miss you");
    };

    let userName = getDisplayNameInternal(caller);
    let event : MissYouEvent = {
      userId = caller;
      userName;
      timestamp = Time.now();
    };

    missYouEvents.add(event);

    // Keep only the last 50 events
    if (missYouEvents.size() > 50) {
      ignore missYouEvents.removeLast();
    };
  };

  public query ({ caller }) func getMissYouEvents() : async [MissYouEvent] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view miss you events");
    };
    missYouEvents.toArray().sort();
  };

  // ===============
  // Countdown Timer
  // ===============

  public shared ({ caller }) func setCountdownDate(date : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can set countdown date");
    };

    if (date.size() > 25) {
      Runtime.trap("Date string too long");
    };

    countdownDate := ?date;
  };

  public query ({ caller }) func getCountdownDate() : async ?Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view countdown date");
    };
    countdownDate;
  };

  // =================
  // User Display Names
  // =================

  public shared ({ caller }) func setDisplayName(name : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can set display name");
    };

    if (name.size() > 50) {
      Runtime.trap("Display name must be 50 characters or less");
    };

    userNames.add(caller, name);
  };

  public query ({ caller }) func getDisplayName(user : Principal) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view display names");
    };
    getDisplayNameInternal(user);
  };

  func getDisplayNameInternal(user : Principal) : Text {
    switch (userNames.get(user)) {
      case (null) { "Anonymous" };
      case (?name) { name };
    };
  };

  public query ({ caller }) func getMyDisplayName() : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view display names");
    };
    getDisplayNameInternal(caller);
  };

  public query ({ caller }) func getAllDisplayNames() : async [(Principal, Text)] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view display names");
    };
    userNames.toArray();
  };
};
