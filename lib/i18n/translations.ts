import {
  getEchoGuideCopy,
  getEchoIcebreakerPools,
  type EchoIcebreakerPoolsByContext,
} from '@/lib/i18n/echo-guide-content';

export type Language = 'en' | 'it' | 'fr' | 'de';

export interface Translations {
  common: {
    loading: string;
    saving: string;
    saved: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    create: string;
    back: string;
    close: string;
    confirm: string;
    signOut: string;
  };
  nav: {
    demoBiographies: string;
    myBiography: string;
    workspace: string;
    dashboard: string;
    biography: string;
    settings: string;
    logout: string;
    admin: string;
    reviewer: string;
    notifications: string;
    darkMode: string;
    decreaseFontSize: string;
    increaseFontSize: string;
    signOut: string;
  };
  auth: {
    login: string;
    register: string;
    email: string;
    password: string;
    name: string;
    confirmPassword: string;
    alreadyHaveAccount: string;
    dontHaveAccount: string;
    signIn: string;
    signUp: string;
    loggingIn: string;
    creatingAccount: string;
    welcomeBack: string;
    createYourAccount: string;
    registerSubtitle: string;
    fullName: string;
    yourName: string;
    emailPlaceholder: string;
    enterPassword: string;
    atLeastSixChars: string;
    repeatPassword: string;
    passwordsDoNotMatch: string;
    passwordMinLength: string;
    createOne: string;
    createAccount: string;
    forgotPassword: string;
    forgotPasswordTitle: string;
    forgotPasswordSubtitle: string;
    forgotPasswordButton: string;
    forgotPasswordSending: string;
    forgotPasswordSuccess: string;
    forgotPasswordSuccessDetail: string;
    backToLogin: string;
    resetPassword: string;
    resetPasswordTitle: string;
    resetPasswordSubtitle: string;
    newPassword: string;
    confirmNewPassword: string;
    resetPasswordButton: string;
    resetPasswordUpdating: string;
    resetPasswordSuccess: string;
    resetPasswordSuccessDetail: string;
    resetPasswordInvalidLink: string;
    resetPasswordInvalidLinkDetail: string;
    resetPasswordRequestNew: string;
    resetPasswordVerifying: string;
    atLeastEightChars: string;
    verifyEmailTitle: string;
    verifyEmailSubtitle: string;
    verifySentTo: string;
    verifyEmailDetail: string;
    verifyEmailLinkSent: string;
    verifyEmailAutoUpdate: string;
    verifyEmailChecking: string;
    verifyEmailAlreadyConfirmed: string;
    verifyEmailConfirmedTitle: string;
    verifyEmailConfirmedDetail: string;
    verifyEmailFailedTitle: string;
    verifyEmailFailedDetail: string;
    verifyEmailResendSuccessInline: string;
    verifyEmailDidntReceive: string;
    resendVerification: string;
    resendVerificationSending: string;
    resendVerificationSuccess: string;
    useAnotherEmail: string;
    resendCooldown: string;
    resendNewConfirmEmail: string;
    invalidCredentials: string;
    emailNotVerified: string;
    emailNotVerifiedDetail: string;
    mustAcceptTerms: string;
    accountSuspended: string;
    registrationLanguage: string;
    registrationLanguageHint: string;
    registrationLanguageAlertTitle: string;
    registrationLanguageAlertMessage: string;
    passwordRequirementsTitle: string;
    passwordReqMinLength: string;
    passwordReqLowercase: string;
    passwordReqUppercase: string;
    passwordReqDigit: string;
    passwordReqSymbol: string;
    passwordMissingPrefix: string;
    passwordMissingConjunction: string;
    passwordMissingMinLength: string;
    passwordMissingLowercase: string;
    passwordMissingUppercase: string;
    passwordMissingDigit: string;
    passwordMissingSymbol: string;
    passwordValid: string;
    passwordPwned: string;
    passwordWeakCharacters: string;
    passwordWeakGeneric: string;
    showPassword: string;
    hidePassword: string;
  };
  waitlist: {
    landingTitle: string;
    landingLead: string;
    landingBeta: string;
    alreadyHaveAccess: string;
    holdingTitle: string;
    holdingLead: string;
    registeredOn: string;
    holdingBeta: string;
    betaBanner: string;
    localSaveBanner: string;
    exportHint: string;
    loginNotice: string;
    loginNoticeClose: string;
  };
  accountSettings: {
    language: string;
    languageLockedHint: string;
    appearance: string;
    fontSize: string;
    fontSizeSmall: string;
    fontSizeNormal: string;
    fontSizeLarge: string;
    fontSizeExtraLarge: string;
    aiFeatures: string;
    aiFeaturesDescription: string;
    aiFeaturesPurgeRetry: string;
    account: string;
    dangerZone: string;
  };
  dashboard: {
    title: string;
    createBiography: string;
    noBiographies: string;
    noBiographiesSubtitle: string;
    totalBiographies: string;
    wordsWritten: string;
    completedSections: string;
    lastUpdated: string;
    draft: string;
    sectionsComplete: string;
    finalVersion: string;
    statusRemoved: string;
    private: string;
    family: string;
    public: string;
    welcome: string;
    yourWorkspace: string;
    yourBiographies: string;
    tryAgain: string;
    drafts: string;
    status: string;
    visibility: string;
    progress: string;
    statusPublished: string;
    statusUnderReview: string;
    statusPdfDraft: string;
    statusLockedPendingScreening: string;
    statusSuspendedPendingVerification: string;
    statusRevisionRequested: string;
    statusRevisionPendingReview: string;
    statusRevisionOverdue: string;
    underReviewMessage: string;
    untitledBiography: string;
    goToWorkspace: string;
    continueWriting: string;
    startWriting: string;
    continueLastSection: string;
    updateAvailabilityMessage: string;
    oneBiographyLimit: string;
    nextChapterAvailableNow: string;
    nextChapterAvailableOn: string;
    nextChapterCooldownDays: string;
  };
  biography: {
    newBiography: string;
    biographyTitle: string;
    titlePlaceholder: string;
    selectLanguage: string;
    privacyLevel: string;
    createButton: string;
    creating: string;
    deleteTitle: string;
    deleteMessage: string;
    deleting: string;
    sections: string;
    todos: string;
    notes: string;
    aiSuggestions: string;
    aiTimeout: string;
    shareLink: string;
    export: string;
    exporting: string;
    continueWriting: string;
    untitled: string;
    updated: string;
    startDescription: string;
    onlyYouCanAccess: string;
    shareWithFamily: string;
    anyoneWithLink: string;
    enterTitle: string;
    failedToCreate: string;
    notFound: string;
    returnToDashboard: string;
    startWritingButton: string;
    titleLabel: string;
    privacyLabel: string;
    subjectNameLabel: string;
    subjectNamePlaceholder: string;
    writerNameLabel: string;
    writerNamePlaceholder: string;
    writtenBy: string;
    memorialDetailsSubtitle: string;
    addAuthorName: string;
  };
  writingModeOnboarding: {
    stepTitle: string;
    stepSubtitle: string;
    writeHereTitle: string;
    writeHereDescription: string;
    guidedChaptersLabel: string;
    guidedChaptersDescription: string;
    freewritingLabel: string;
    freewritingDescription: string;
    importTitle: string;
    importDescription: string;
    continueButton: string;
    backButton: string;
  };
  modeSwitchWarning: {
    step1Title: string;
    step1Message: string;
    step1Confirm: string;
    step2Title: string;
    step2Message: string;
    step2ExportButton: string;
    step2SkipButton: string;
    step2Exporting: string;
    step3Title: string;
    step3Message: string;
    step3Checkbox: string;
    step3Confirm: string;
    step3Cancel: string;
    step3Deleting: string;
    fromSections: string;
    fromFreeflow: string;
    toSections: string;
    toFreeflow: string;
    goBack: string;
  };
  exportDialog: {
    title: string;
    description: string;
    exportReviewLocked: string;
    pdfPreview: string;
    previewAction: string;
    previewGenerating: string;
    pdfNotice: string;
    formatLabel: string;
    contentLabel: string;
    allSections: string;
    completedSections: string;
    customSections: string;
    additionalOptions: string;
    separateFiles: string;
    includeNotesTodos: string;
    cancel: string;
    export: string;
    exporting: string;
    noSectionsError: string;
    exportError: string;
    fontLoadError: string;
    pdfFormat: string;
    pdfB5Standard: string;
    txtFormat: string;
    rtfFormat: string;
    docxFormat: string;
    emptySection: string;
    createdWith: string;
    allRightsReserved: string;
    preface: string;
    epilogue: string;
    acknowledgements: string;
    specificCredits: string;
    backCoverDescription: string;
    backCoverPropertyStatement: string;
    backCoverAiStatement: string;
    backCoverFooter: string;
    rightsReserved: string;
    rightsLicensed: string;
    backCoverLicenseStatement: string;
    unprintableCharacters: string;
    photoUnavailable: string;
    bookPartsUnavailable: string;
    noCoverPhotoWarning: string;
    pdfDraftNotice: string;
    draftIterationNone: string;
    pdfLayoutProofNotice: string;
    draftIterationCurrent: string;
    draftIterationWarning: string;
    draftLimitReached: string;
    /** Must enter pdf_draft status before watermarked draft downloads */
    draftPhaseRequiredBeforeDraft: string;
    finalDraftConfirmTitle: string;
    finalDraftConfirmDescription: string;
    draftAiReviewTitle: string;
    draftAiQuality: string;
    draftAiUnavailable: string;
    draftAiSeverity3Block: string;
    draftAiStrengths: string;
    draftAiSuggestions: string;
    draftAiSuggestionNarrative: string;
    draftAiSuggestionCompleteness: string;
    draftAiSuggestionClarity: string;
    draftAiSuggestionStyle: string;
    draftAiFeedbackUnavailable: string;
    draftRecordUnavailable: string;
    preprintCheckHint: string;
    preprintCheckAction: string;
    preprintCheckRunning: string;
    preprintCheckWaiting: string;
    preprintAlreadyChecked: string;
    preprintLimitExhausted: string;
    preprintPartOf: string;
  };
  sectionTitles: {
    childhood: string;
    family: string;
    education: string;
    career: string;
    'life-events': string;
    relationships: string;
    challenges: string;
    passions: string;
    legacy: string;
    freeflow: string;
    title_and_names: string;
    final_version: string;
    dedication: string;
    epigraph: string;
    preface: string;
    epilogue: string;
    acknowledgements: string;
    specific_credits: string;
    photo_captions: string;
    life_events: string;
    relations: string;
  };
  sections: {
    earlyYears: string;
    family: string;
    education: string;
    career: string;
    relationships: string;
    achievements: string;
    challenges: string;
    hobbies: string;
    legacy: string;
    noContent: string;
    noContentHint: string;
    startWriting: string;
  };
  ai: {
    suggestions: string;
    improve: string;
    expand: string;
    grammar: string;
    guidedPrompt: string;
    generating: string;
    noSuggestions: string;
  };
  editor: {
    authorCheck: {
      title: string;
      show: string;
      hide: string;
      intro: string;
      photo: string;
      cover: string;
      resend: string;
      ask: string;
      asked: string;
      textChanged: string;
    };
    checkGrammar: string;
    needHelp: string;
    summarize: string;
    aiOn: string;
    aiOff: string;
    chars: string;
    startWritingAbout: string;
    markAsTodo: string;
    grammarStyle: string;
    analyzingWithAi: string;
    lookingGood: string;
    noGrammarIssues: string;
    suggestionsFound: string;
    original: string;
    suggestion: string;
    accept: string;
    reject: string;
    applied: string;
    dismissed: string;
    unsaved: string;
    saveFailed: string;
    todoItems: string;
    signInForAi: string;
    failedGrammar: string;
    grammarUnavailableForLanguage: string;
    selectParagraphForGrammar: string;
    grammarSelectionTitle: string;
    grammarSelectionTooLong: string;
    grammarSelectionGotIt: string;
    grammarApplyFailed: string;
    editorMode: string;
    conversationMode: string;
    publishedChapterNotice: string;
    freeFlowTab: string;
    sectionsTab: string;
    chaptersEmpty: string;
    addChapter: string;
    newChapterTitle: string;
    tools: string;
    freeFlowReadOnly: string;
    importFreeFlowHint: string;
    importSaveTo: string;
    importDestinationFreeFlow: string;
    importFieldNotEmpty: string;
    importReplace: string;
    importAddAtEnd: string;
    exportModeFreeFlow: string;
    exportModeSections: string;
    bookStructureTitle: string;
    bookStructureAuthorCopyrightPage: string;
    /** Nome breve per elenchi (es. promemoria traduzione). */
    bookStructureAuthorCopyrightPageShort: string;
    bookStructureFrontMatter: string;
    bookStructureBackMatter: string;
    bookStructureDedication: string;
    bookStructureEpigraph: string;
    bookStructureEpigraphQuote: string;
    bookStructureEpigraphSource: string;
    bookStructurePreface: string;
    bookStructureEpilogue: string;
    bookStructureAcknowledgements: string;
    bookStructureCredits: string;
    bookStructureDedicationPlaceholder: string;
    bookStructureEpigraphQuotePlaceholder: string;
    bookStructureEpigraphSourcePlaceholder: string;
    bookStructurePrefacePlaceholder: string;
    bookStructureEpiloguePlaceholder: string;
    bookStructureAcknowledgementsPlaceholder: string;
    bookStructureCreditPlaceholder: string;
    importNoticeSectionsMode: string;
    importNoticeFreeflowMode: string;
    importConflictQuestion: string;
    notSavedYet: string;
    importFreeFlowReplace: string;
    importFreeFlowAppend: string;
    bookStructureMainText: string;
    bookStructureImportText: string;
    bookStructureImportTitle: string;
    bookStructureImportDescription: string;
    bookStructureImportPaste: string;
    bookStructureImportPastePlaceholder: string;
    bookStructureImportOrFile: string;
    bookStructureImportSelectFile: string;
    bookStructureImportConfirm: string;
    bookStructureImportReplaceWarning: string;
    bookStructureImportReplace: string;
    bookStructureImportCancel: string;
    noChaptersWarning: string;
    revisionRequired: string;
    screeningTextChanged: string;
    screeningTooLong: string;
    /** Load guard: saved text ≠ editor rebuild — read-only, nothing lost. */
    loadTextLostReadOnly: string;
    textLockedForStatus: string;
    reopenForNewChapter: string;
    reopenDialogTitle: string;
    reopenDialogBody: string;
    reopenConfirm: string;
    reopenCancel: string;
    reopenDone: string;
    reopenCooldownToast: string;
    /** Same banner list, when flags come from AI screening (under_review), not moderator request_edit */
    /** Short line under the mustard “human review” banner when partial edit is available */
    /** Re-run AI screening after editing flagged passages (under_review) */
    revisionFlaggedPassages: string;
    revisionReviewerNote: string;
    revisionDismiss: string;
    publicationStartPdfButton: string;
    publicationPdfDraftHint: string;
    publicationApproveFinalButton: string;
    publicationExportPdf: string;
    /** Hint when user can still use legacy “submit for review” from draft */
    publicationLegacySubmitHint: string;
    reviewPublication: {
      menuItem: string;
      title: string;
      description: string;
      incompleteMessage: string;
      freeflowEmptyHint: string;
      statusUnderReview: string;
      statusLockedPendingScreening: string;
      underReviewHint: string;
      lockedPendingScreeningHint: string;
      screeningPendingHint: string;
      revisionFlaggedHint: string;
      stepChapterOrderTitle: string;
      stepChapterOrderDesc: string;
      stepChapterOrderButton: string;
      stepFreeflowPrepareTitle: string;
      stepFreeflowPrepareDesc: string;
      stepFreeflowPrepareButton: string;
      stepSubmitTitle: string;
      stepSubmitDesc: string;
      stepSubmitButton: string;
      stepPdfDraftTitle: string;
      stepPdfDraftDesc: string;
      stepPdfDraftButton: string;
      stepExportTitle: string;
      stepExportDesc: string;
      stepExportButton: string;
      stepApproveTitle: string;
      stepApproveDesc: string;
      stepApproveButton: string;
      approveDisabledHint: string;
      approveAiPendingHint: string;
      approveAiSuggestionsHint: string;
      backToWriting: string;
      backToWritingDone: string;
      textChanged: string;
      finalPdfFailed: string;
      severity3BlockHint: string;
      publishedTitle: string;
      publishedDesc: string;
      draftProgress: string;
    };
  };
  formatting: {
    bold: string;
    italic: string;
    underline: string;
    strikethrough: string;
    superscript: string;
    subscript: string;
    alignLeft: string;
    alignCenter: string;
    alignRight: string;
    alignJustify: string;
    heading1: string;
    chapterTitle: string;
    heading2: string;
    heading3: string;
    paragraph: string;
    bulletList: string;
    numberedList: string;
    increaseIndent: string;
    decreaseIndent: string;
    quote: string;
    horizontalRule: string;
    separator: string;
    clearFormatting: string;
    menu: string;
    styleBold: string;
    styleItalic: string;
    styleTitle: string;
    styleBullet: string;
    styleNumber: string;
    styleQuote: string;
  };
  conversation: {
    finishSection: string;
    send: string;
    draftGenerated: string;
    switchToEditorToRefine: string;
  };
  status: {
    biographyCompleted: string;
    markedComplete: string;
    draftBiography: string;
    markCompleteWhenFinished: string;
    markComplete: string;
    markIncomplete: string;
    sectionCompletedHint: string;
    markAsDraft: string;
    updating: string;
    confirmCompleteTitle: string;
    confirmCompleteMessage: string;
  };
  voice: {
    startRecording: string;
    stopRecording: string;
    recording: string;
    transcribing: string;
    notSupported: string;
    permissionDenied: string;
    record: string;
    clearTranscript: string;
    microphoneDenied: string;
    noSpeechDetected: string;
    voiceNetworkError: string;
    voiceServiceUnavailable: string;
    microphoneNotFound: string;
    voiceUnknownError: string;
    voiceNotSupported: string;
  };
  share: {
    publicLink: string;
    copyLink: string;
    linkCopied: string;
    generateLink: string;
    generating: string;
    shareDescription: string;
    publicViewDescription: string;
    familyViewDescription: string;
    copied: string;
    copy: string;
    visibilityDialogSubtitle: string;
    privateModeDescription: string;
    familyModeDescription: string;
    publicModeDescription: string;
    defaultBadge: string;
  };
  view: {
    accessDenied: string;
    notAvailable: string;
    returnHome: string;
    downloadPdf: string;
    downloadRtf: string;
    downloadTxt: string;
    downloadDocx: string;
    by: string;
    writtenBy: string;
    preservingStories: string;
    tokenMissing: string;
    notFoundOrDenied: string;
    biographyPrivate: string;
    archivedBanner: string;
    provisionalMark: string;
    pioneerNote: string;
    publishedOn: string;
    reportButton: string;
    reportModalTitle: string;
    reportModalSubtitle: string;
    reportTypeLabel: string;
    reportTypePlaceholder: string;
    reportDescriptionLabel: string;
    reportDescriptionPlaceholder: string;
    reportSubmit: string;
    reportSubmitting: string;
    reportSuccess: string;
    reportError: string;
    reportTypeLevel1: string;
    reportTypeLevel2: string;
    reportTypeLivingPerson: string;
    reportTypeRightToOblivion: string;
    reportTypeImpersonation: string;
    reportTypeCopyright: string;
    reportTypeOther: string;
    reportTypeIllegalContent: string;
    reportTypeSensitivePersonalData: string;
    reportTypeDefamation: string;
    reportRateLimited: string;
    writtenIn: string;
    contentRightsNoticeAriaLabel: string;
    contentRightsNoticeParagraph1: string;
    contentRightsNoticeParagraph2: string;
    pdfOriginalLanguage: string;
    downloadsUnavailable: string;
    languageNameEn: string;
    languageNameIt: string;
    languageNameFr: string;
    languageNameDe: string;
    galleryPhotos: string;
    galleryLightboxTitle: string;
    galleryLightboxPrevious: string;
    galleryLightboxNext: string;
    galleryPhotoCounter: string;
    galleryOpenPhoto: string;
    /** Language switcher on the public reading page. */
    readIn: string;
    /** Parenthetical mark for the original edition in the switcher. */
    originalEdition: string;
  };
  footer: {
    supportUs: string;
    hostedInSwitzerland: string;
    termsOfService: string;
    privacyPolicy: string;
    cookiePolicy: string;
    credits: string;
    umIdentifier: string;
  };
  helpDialog: {
    title: string;
    description: string;
    askEcho: string;
    requestAccess: string;
    downloadManual: string;
    downloadHint: string;
    downloadEn: string;
    englishFallback: string;
    manualVersion: string;
    openAria: string;
  };
  trustedDevices: {
    title: string;
    stay: string;
    stayDescription: string;
    iphoneHint: string;
    unknown: string;
    lastUsed: string;
    disconnect: string;
    disconnected: string;
    signOutEverywhere: string;
    signOutEverywhereDescription: string;
    failed: string;
    staffNotAllowed: string;
  };
  audioImport: {
    button: string;
    tellButton: string;
    hint: string;
    privacy: string;
    title: string;
    keepOpen: string;
    sending: string;
    preparing: string;
    writing: string;
    writingPart: string;
    oneAtATime: string;
    errors: Record<
      'not_audio' | 'too_long' | 'too_big' | 'busy' | 'network' | 'unauthorized' | 'ai_off' | 'failed',
      string
    >;
  };
  tell: {
    modeSimple: string;
    modeSimpleDetail: string;
    modeExpert: string;
    modeExpertDetail: string;
    modeTitle: string;
    switchToExpert: string;
    backHome: string;
    back: string;
    locked: string;
    aiOff: string;
    loadFailed: string;
    saveFailed: string;
    firstTitle: string;
    firstDetail: string;
    memorialFirstTitle: string;
    memorialFirstDetail: string;
    resumeTitle: string;
    resumeDetail: string;
    allDone: string;
    allDoneDetail: string;
    begin: string;
    continue: string;
    chooseTopic: string;
    changeTopic: string;
    readStories: string;
    listen: string;
    tell: string;
    anotherQuestion: string;
    listening: string;
    paused: string;
    takeYourTime: string;
    almostOver: string;
    finished: string;
    pause: string;
    resume: string;
    writing: string;
    writingDetail: string;
    yourWords: string;
    keep: string;
    addMore: string;
    tellAgain: string;
    redoTitle: string;
    redoDetail: string;
    redoNo: string;
    redoYes: string;
    thanks: string;
    savedDetail: string;
    enoughToday: string;
    themeDone: string;
    themeDoneDetail: string;
    topicsTitle: string;
    progress: string;
    otherChapter: string;
    openingText: string;
    readTitle: string;
    wholeBook: string;
    nextChapter: string;
    readAloud: string;
    stopReading: string;
    change: string;
    changeTitle: string;
    fixError: string;
    fixAsk: string;
      fixMore: string;
      fixRemoved: string;
      readFailed: string;
    addToAsk: string;
    retellAsk: string;
    fixWorking: string;
    fixTitle: string;
    fixBefore: string;
    fixAfter: string;
    fixAgain: string;
    fixLeave: string;
    fixNone: string;
    fixFailed: string;
    fixLimit: string;
    fixTooLong: string;
    textChanged: string;
    textChangedDraft: string;
    remove: string;
    removeConfirm: string;
    removeNo: string;
    removeYes: string;
    textSize: string;
    sizeLarge: string;
    sizeLarger: string;
    sizeLargest: string;
    contrast: string;
    done: string;
  };
  acceptance: {
    title: string;
    intro: string;
    points: string[];
    readPrivacy: string;
    readTerms: string;
    accept: string;
    failed: string;
    refuse: string;
    settings: string;
  };
  completion: {
    reminder: string;
    title: string;
    body: string;
    pausedTitle: string;
    pausedBody: string;
    publish: string;
    link: string;
    extend: string;
    help: string;
    extended: string;
    failed: string;
    linkReady: string;
    copy: string;
    copied: string;
    pausedNotice: string;
  };
  supportBanner: {
    label: string;
    text: string;
    button: string;
    close: string;
  };
  voiceClips: {
    title: string;
    intro: string;
    consentText: string;
    sign: string;
    grant: string;
    granted: string;
    empty: string;
    clip: string;
    remove: string;
    revoke: string;
    revokeHint: string;
    failed: string;
  };
  whatsNew: {
    title: string;
    older: string;
    close: string;
  };
  appVersion: {
    title: string;
    ready: string;
    update: string;
    later: string;
    latest: string;
    checking: string;
    unknown: string;
  };
  supportPage: {
    title: string;
    lead: string;
    inPreparation: string;
    donateTitle: string;
    donateBody: string;
    memberTitle: string;
    memberBody: string;
    contact: string;
  };
  /** Pagina «Sostienici» completa: testi approvati, da non ritoccare qui. */
  supportUs: {
    meta: {
      title: string;
      description: string;
    };
    hero: {
      title: string;
      body: string;
      cost: string;
    };
    member: {
      title: string;
      intro: string;
      benefits: string;
    };
    standard: {
      title: string;
      price: string;
      body: string;
      button: string;
    };
    founding: {
      title: string;
      price: string;
      body: string;
      button: string;
    };
    company: {
      title: string;
      price: string;
      body: string;
      button: string;
      subject: string;
    };
    donation: {
      title: string;
      body: string;
      button: string;
    };
    bank: {
      title: string;
      body: string;
      recipient: string;
      iban: string;
      bic: string;
      copy: string;
      copied: string;
      email: string;
      subject: string;
    };
    faq: {
      title: string;
      items: Array<{ q: string; a: string }>;
    };
    other: {
      title: string;
      body: string;
      button: string;
    };
  };
  creditsPage: {
    orgHeading: string;
    nameLabel: string;
    legalName: string;
    legalFormLabel: string;
    legalForm: string;
    seatLabel: string;
    seat: string;
    emailLabel: string;
    websiteLabel: string;
    codeLabel: string;
    licenseLabel: string;
    lawLabel: string;
    law: string;
    courtsLabel: string;
    courts: string;
    presidentLabel: string;
    president: string;
    uidLabel: string;
    uid: string;
    registerLabel: string;
    register: string;
    zefixLabel: string;
    umHeading: string;
  };
  umId: {
    label: string;
    yearWord: string;
    exists: string;
    issuedOn: string;
    contentUnavailable: string;
    notFound: string;
    invalid: string;
    unsupportedScript: string;
    creditsTitle: string;
    creditsLead: string;
    creditsBody: string;
    metadataCc0: string;
  };
  permanence: {
    title: string;
    titleSelf: string;
    why: string;
    whySelf: string;
    nameAsWritten: string;
    nameAsWrittenSelf: string;
    nameHint: string;
    nameHintSelf: string;
    nameRequired: string;
    romanized: string;
    romanizationSystem: string;
    romanizationSystemHint: string;
    birth: string;
    death: string;
    datePrecision: string;
    dateUnknown: string;
    dateExactDay: string;
    dateMonthYear: string;
    dateYearOnly: string;
    dateApprox: string;
    dateDecade: string;
    year: string;
    month: string;
    day: string;
    dateAsGiven: string;
    dateAsGivenHint: string;
    place: string;
    birthPlace: string;
    deathPlace: string;
    placesTitle: string;
    placesHint: string;
    placesHintSelf: string;
    addPlace: string;
    removePlace: string;
    placePlaceholder: string;
    placeHint: string;
    clear: string;
    howDoYouKnow: string;
    assertedSelf: string;
    assertedFamily: string;
    assertedDocument: string;
    assertedInstitution: string;
    assertedUnknown: string;
    sourceNote: string;
    sourceNoteHint: string;
    confidence: string;
    confidenceCertain: string;
    confidenceProbable: string;
    confidenceUncertain: string;
    confidenceUnknown: string;
    save: string;
    saved: string;
    loading: string;
    relationsTitle: string;
    relationsTitleSelf: string;
    relationsHint: string;
    addRelation: string;
    removeRelation: string;
    relationKind: string;
    relationLabel: string;
    relationLabelHint: string;
    relatedName: string;
    relatedUmId: string;
    relationParent: string;
    relationChild: string;
    relationSibling: string;
    relationSpouse: string;
    relationOther: string;
  };
  rightsChoice: {
    title: string;
    intro: string;
    scopeNote: string;
    optionByNcSaTitle: string;
    optionByNcSaBody: string;
    optionBySaTitle: string;
    optionBySaBody: string;
    ifUnsure: string;
    changeMind: string;
    nameStays: string;
    legalDetails: string;
    confirm: string;
    cancel: string;
    currentLicense: string;
    upgradeButton: string;
    upgradeTitle: string;
    upgradeBody: string;
    upgradeConfirm: string;
  };
  welcome: {
    title: string;
    subtitle: string;
    selectLanguage: string;
    continue: string;
  };
  toast: {
    biographySaved: string;
    biographyCreated: string;
    biographyDeleted: string;
    pdfExported: string;
    linkCopied: string;
    error: string;
    tooManyRequests: string;
    requestFailed: string;
  };
  coach: {
    greeting: string;
    goodMorning: string;
    goodAfternoon: string;
    goodEvening: string;
    wordsWritten: string;
    inSections: string;
    progressComplete: string;
    lastActivity: string;
    daysAgo: string;
    today: string;
    yesterday: string;
    readyWhenYouAre: string;
    almostDone: string;
    wantToFinish: string;
    readyToStart: string;
    guideFirstStory: string;
    conversationPending: string;
    continueConversation: string;
    continueWriting: string;
    startNewSection: string;
    quickSession: string;
    firstHundredWords: string;
    firstSectionComplete: string;
    biographyComplete: string;
    dailyPrompt: string;
    of: string;
    sections: string;
    pendingReminders: string;
    viewAllReminders: string;
  };
  accessibility: {
    uiFontSize: string;
    editorFontSize: string;
    small: string;
    normal: string;
    large: string;
    extraLarge: string;
  };
  biographyType: {
    title: string;
    subtitle: string;
    autobiography: string;
    autobiographyDescription: string;
    autobiographyButton: string;
    mostPopular: string;
    deceased: string;
    deceasedDescription: string;
    deceasedButton: string;
    warningTitle: string;
    warningLine1: string;
    warningLine2: string;
    warningLine3: string;
    warningLine4: string;
  };
  declaration: {
    stepIndicator: string;
    title: string;
    subtitle: string;
    checkbox1: string;
    checkbox1Helper: string;
    checkbox2: string;
    checkbox3: string;
    checkbox3TermsLink: string;
    checkbox3PrivacyLink: string;
    checkbox4: string;
    checkbox4Helper: string;
    infoTitle: string;
    canWriteTitle: string;
    canWriteLine1: string;
    canWriteLine2: string;
    canWriteLine3: string;
    cannotWriteTitle: string;
    cannotWriteLine1: string;
    cannotWriteLine2: string;
    cannotWriteLine3: string;
    cannotWriteLine4: string;
    acceptButton: string;
  };
  deceasedDeclaration: {
    stepIndicator: string;
    title: string;
    subtitle: string;
    reviewPeriodTitle: string;
    reviewPeriodText: string;
    checkbox1: string;
    checkbox1Helper: string;
    checkbox2: string;
    checkbox2Helper: string;
    checkbox3: string;
    checkbox3Helper: string;
    checkbox4: string;
    checkbox4Helper: string;
    checkbox5: string;
    checkbox5TermsLink: string;
    checkbox5PrivacyLink: string;
    perspectivesTitle: string;
    perspectivesText: string;
    perspectivesBullet1: string;
    perspectivesBullet2: string;
    perspectivesBullet3: string;
    legalWarningTitle: string;
    legalWarningText: string;
    legalWarningBullet1: string;
    legalWarningBullet2: string;
    legalWarningBullet3: string;
    acceptButton: string;
  };
  importDialog: {
    title: string;
    titleFreeflow: string;
    titleWithSection: string;
    titleNoSection: string;
    description: string;
    dragFile: string;
    dragFileHint: string;
    formats: string;
    selectFile: string;
    or: string;
    pasteLabel: string;
    pastePlaceholder: string;
    analyzeText: string;
    preview: string;
    sectionsFound: string;
    autoImport: string;
    singleSectionNotice: string;
    useMarkers: string;
    replaceExisting: string;
    aiDetectPrompt: string;
    detectSections: string;
    back: string;
    import: string;
    fileReadError: string;
    pasteTextFirst: string;
    textAnalysisError: string;
    aiAuthRequired: string;
    aiNoSections: string;
    aiDetectionError: string;
    multiImportUnavailable: string;
    loading: string;
    fileTooLarge: string;
    pdfTooLarge: string;
    pdfPhoto: string;
    pdfOneAtATime: string;
    keepCoverQuestion: string;
    keepCoverYes: string;
    keepCoverNo: string;
    pdfInsidePhoto: string;
    docUnsupported: string;
    formatUnsupported: string;
    tooManyFiles: string;
    filesQueued: string;
    /** Italian short notice: tables flattened to paragraphs. */
    tablesFlattenedNotice: string;
    /** Italian short notice: body images ignored. */
    imagesIgnoredNotice: string;
  };
  importMapping: {
    title: string;
    description: string;
    suggestAi: string;
    aiError: string;
    sourceAi: string;
    sourceTitle: string;
    sourceManual: string;
    confidenceHigh: string;
    confidenceMedium: string;
    confidenceLow: string;
    skipBlock: string;
    confirmImport: string;
    reviewRequired: string;
    untitledBlock: string;
  };
  notesAndTodos: {
    title: string;
    recordAudio: string;
    importText: string;
    exportText: string;
    notesTab: string;
    todosTab: string;
    addNotePlaceholder: string;
    addNote: string;
    noNotes: string;
    editNote: string;
    deleteNote: string;
    cancel: string;
    save: string;
    createdAt: string;
    addTodoDescription: string;
    priorityLow: string;
    priorityMedium: string;
    priorityHigh: string;
    dueDate: string;
    clearDueDate: string;
    removeDueDate: string;
    addTodo: string;
    filterAll: string;
    filterPending: string;
    filterCompleted: string;
    noTodos: string;
    noCompletedTodos: string;
    loadingNotes: string;
    noNotesYet: string;
    noPendingItems: string;
    editTodo: string;
    deleteTodo: string;
    confirmDelete: string;
    confirmDeleteNote: string;
    confirmDeleteTodo: string;
    sortBy: string;
    sortByDate: string;
    sortByPriority: string;
    sortByDueDate: string;
    globalTitle: string;
    notesAndTodosMenuItem: string;
  };
  aiReview: {
    title: string;
    original: string;
    suggestion: string;
    selected: string;
    select: string;
    ignore: string;
    narrativeLabel: string;
    narrativeDesc: string;
    formalLabel: string;
    formalDesc: string;
    intimateLabel: string;
    intimateDesc: string;
    generating: string;
    generate: string;
    applying: string;
    wordCount: string;
    characterCount: string;
    sentences: string;
    paragraphs: string;
    close: string;
  };
  deleteDialog: {
    deleteBiographyLink: string;
    deleteAccountLink: string;
    bioModal1Title: string;
    bioModal1Message: string;
    bioModal2Title: string;
    bioModal2Message: string;
    checkboxIrreversible: string;
    /** La parola da scrivere: deve comparire uguale in bioInputPlaceholder. */
    bioConfirmWord: string;
    bioInputPlaceholder: string;
    accountModal1Title: string;
    accountModal1Message: string;
    bioCount: string;
    accountModal2Title: string;
    accountModal2Message: string;
    checkboxAllData: string;
    /** La frase da scrivere: deve comparire uguale in accountInputPlaceholder. */
    accountConfirmWord: string;
    accountInputPlaceholder: string;
    buttonCancel: string;
    buttonContinue: string;
    buttonDeleteBio: string;
    buttonDeleteAccount: string;
    successToastBio: string;
    errorDeleteBio: string;
    successMessageAccount: string;
  };
  aiUsage: {
    dailyLimit: string;
    weeklyLimit: string;
    dailyLimitReached: string;
    weeklyLimitReached: string;
    dailyLimitDetail: string;
    weeklyLimitDetail: string;
    resetsAt: string;
    today: string;
    thisWeek: string;
    usageIndicatorTitle: string;
    unlimited: string;
  };
  photos: {
    panelTitle: string;
    counter: string;
    uploadButton: string;
    captionPlaceholder: string;
    layoutLabel: string;
    layoutFullPage: string;
    layoutCover: string;
    layoutTwoVertical: string;
    layoutTwoHorizontal: string;
    layoutThreeMixed: string;
    coverCompositeTitle: string;
    customA5CoverLabel: string;
    customA5CoverHint: string;
    galleryPhotosHeading: string;
    deleteButton: string;
    deleteConfirmTitle: string;
    deleteConfirmMessage: string;
    uploadProgress: string;
    fileTooLarge: string;
    invalidFileType: string;
    uploadError: string;
    heicUnsupported: string;
    fileCorrupt: string;
    tooManyPixels: string;
    photosLocked: string;
    limitReached: string;
    deleteError: string;
    viewGrid: string;
    viewDetail: string;
    gridEditHint: string;
    editionCaptionsTitle: string;
    editionCaptionsProgress: string;
    editionCaptionsRule: string;
    editionCaptionsOriginalPrefix: string;
    editionCaptionsOriginalEmpty: string;
    editionCaptionsPlaceholder: string;
    editionCaptionsSaved: string;
    editionCaptionsSaveFailed: string;
    editionCaptionsLocked: string;
    editionCaptionsEmpty: string;
    editionCaptionsLoading: string;
    editionCaptionsLanguageFallback: string;
    editionCaptionsReadOnly: string;
    editionCaptionsCoverTitle: string;
    editionCaptionsCoverNote: string;
  };
  admin: {
    freezeBiography: string;
    freezeConfirmTitle: string;
    freezeConfirmMessage: string;
    freezing: string;
    frozenBannerTitle: string;
    frozenBannerMessage: string;
    usersSupporterAdd: string;
    usersSupporterRemove: string;
    usersSupporter: string;
    bioActionExtendDeadline: string;
    bioDueDate: string;
    moderationTitle: string;
    moderationSubtitle: string;
    emailReportOpen: string;
    emailReportTitle: string;
    emailReportBiographyId: string;
    emailReportName: string;
    emailReportEmail: string;
    emailReportDescription: string;
    emailReportSubmit: string;
    emailReportSuccess: string;
    emailReportError: string;
    moderationUnassignedBadge: string;
    filterStatus: string;
    filterType: string;
    filterSort: string;
    filterAll: string;
    statusUnassigned: string;
    statusAssigned: string;
    statusInReview: string;
    statusDecided: string;
    sortNewest: string;
    sortOldest: string;
    typeLevel1: string;
    typeLevel2: string;
    typeLevel3: string;
    typeUserReport: string;
    typeLivingPerson: string;
    typeRightToOblivion: string;
    typeImpersonation: string;
    typeCopyright: string;
    typeOther: string;
    typeIllegalContent: string;
    typeSensitivePersonalData: string;
    typeDefamation: string;
    colDate: string;
    colType: string;
    colBiography: string;
    colStatus: string;
    colAiSummary: string;
    colActions: string;
    actionOpen: string;
    noReports: string;
    loadingReports: string;
    errorLoading: string;
    unknownBiography: string;
    unknownAuthor: string;
    aiNoSummary: string;
    panelBiographyInfo: string;
    panelReportInfo: string;
    panelActions: string;
    panelInternalNotes: string;
    viewBiography: string;
    biographyStatus: string;
    aiViolationLevel: string;
    aiSummaryFull: string;
    flaggedPassages: string;
    flaggedPassageReason: string;
    flaggedPassageLevel: string;
    reporterEmail: string;
    reporterReason: string;
    reporterDetails: string;
    userReportDetails: string;
    noReportDescription: string;
    reportedAt: string;
    noFlaggedPassages: string;
    reportLockedByOther: string;
    reportLockedByOtherFallback: string;
    moderationConflictError: string;
    moderationActionError: string;
    moderationReaderReportHint: string;
    dismissReportKeepPublished: string;
    confirmDismissReport: string;
    confirmDismissReportDetail: string;
    notifyReportDismissed: string;
    freezeAndNotifyAuthor: string;
    confirmFreezeAndNotify: string;
    confirmFreezeAndNotifyDetail: string;
    confirmRequestRevision: string;
    confirmRequestRevisionDetail: string;
    appealUphold: string;
    appealReject: string;
    appealReason: string;
    reviewNotifyError: string;
    notifyFrozenFromReport: string;
    moderationFreezeWhileReviewingDetail: string;
    takeOwnership: string;
    takingOwnership: string;
    approveAndPublish: string;
    publishWithWarning: string;
    returnToAuthor: string;
    removeBiography: string;
    messageToAuthor: string;
    messageToAuthorPlaceholder: string;
    confirmApprove: string;
    confirmApproveDetail: string;
    confirmPublishWarning: string;
    confirmPublishWarningDetail: string;
    confirmReturn: string;
    confirmReturnDetail: string;
    confirmRemove: string;
    confirmRemoveDetail: string;
    confirmAction: string;
    cancelAction: string;
    internalNotesPlaceholder: string;
    saveNotes: string;
    savingNotes: string;
    notesSaved: string;
    notifyPublished: string;
    notifyPublishedWarning: string;
    notifyReturned: string;
    notifyRemoved: string;
    assignedToYou: string;
    assignedToOther: string;
    usersTitle: string;
    usersSubtitle: string;
    usersNavLink: string;
    usersSearchPlaceholder: string;
    usersColAvatar: string;
    usersColName: string;
    usersColEmail: string;
    usersColRole: string;
    usersColJoined: string;
    usersColBiographies: string;
    usersColActions: string;
    usersSaveRole: string;
    usersRoleUser: string;
    usersRoleReviewer: string;
    usersRoleAdmin: string;
    usersRoleSuperAdmin: string;
    usersChangeRoleTitle: string;
    usersChangeRoleMessage: string;
    usersChangeRoleFrom: string;
    usersChangeRoleTo: string;
    usersRoleUpdated: string;
    usersCannotChangeSelf: string;
    usersCannotChangeSelfTooltip: string;
    usersPrev: string;
    usersNext: string;
    usersPageOf: string;
    usersAccessDenied: string;
    usersAccessDeniedMessage: string;
    usersRedirectingIn: string;
    usersLoadError: string;
    usersPageRestrictedToAdmins: string;
    usersColStatus: string;
    usersStatusActive: string;
    usersStatusSuspended: string;
    usersStatusWaitlist: string;
    usersFilterAll: string;
    usersGrantAccess: string;
    usersSelectVisible: string;
    usersSelectOldest: string;
    usersOldestCount: string;
    usersGrantConfirmTitle: string;
    usersGrantConfirmDetail: string;
    usersToastGranted: string;
    usersGrantNoneSelected: string;
    usersSuspend: string;
    usersReinstate: string;
    usersDeleteUser: string;
    usersConfirmSuspendTitle: string;
    usersConfirmSuspendDetail: string;
    usersConfirmReinstateTitle: string;
    usersConfirmReinstateDetail: string;
    usersConfirmDeleteTitle: string;
    usersConfirmDeleteDetail: string;
    usersToastSuspended: string;
    usersToastReinstated: string;
    usersToastDeleted: string;
    usersActionFailed: string;
    usersReviewerLanguages: string;
    usersReviewerLanguagesSaved: string;
    usersReviewerLanguagesError: string;
    overviewTitle: string;
    overviewSubtitle: string;
    navOverview: string;
    navModeration: string;
    navBiographies: string;
    navPublicCatalog: string;
    navReview: string;
    navUsers: string;
    navAiStats: string;
    reviewPageTitle: string;
    reviewPageSubtitle: string;
    reviewColSubject: string;
    reviewColTitle: string;
    reviewColAuthor: string;
    reviewColLanguage: string;
    reviewColType: string;
    reviewColSubmitted: string;
    reviewColRead: string;
    reviewColActions: string;
    reviewApprove: string;
    reviewReject: string;
    reviewConfirmReject: string;
    reviewCancelReject: string;
    reviewReasonLabel: string;
    reviewReasonPlaceholder: string;
    reviewReasonRequired: string;
    reviewEmpty: string;
    reviewEmptySubtitle: string;
    reviewLoadError: string;
    reviewApproveError: string;
    reviewRejectError: string;
    reviewFlaggedPassages: string;
    reviewApprovePassage: string;
    reviewRejectPassage: string;
    reviewAllPassagesReviewed: string;
    reviewAiReason: string;
    aiStatsPageTitle: string;
    aiStatsPageSubtitle: string;
    aiStatsDataNote: string;
    aiStatsFilterToday: string;
    aiStatsFilterLast7: string;
    aiStatsFilterLast30: string;
    aiStatsFilterAllTime: string;
    aiStatsTotalRequests: string;
    aiStatsUniqueUsers: string;
    aiStatsMostUsedAction: string;
    aiStatsAvgPerUser: string;
    aiStatsSection1: string;
    aiStatsSection2: string;
    aiStatsSection3: string;
    aiStatsSection4: string;
    aiStatsColAction: string;
    aiStatsColCount: string;
    aiStatsColName: string;
    aiStatsColEmail: string;
    aiStatsColTotalRequests: string;
    aiStatsColLastUsed: string;
    aiStatsColDate: string;
    aiStatsColUniqueUsers: string;
    aiStatsNoData: string;
    aiStatsLoadError: string;
    aiStatsNever: string;
    statTotalUsers: string;
    statNewThisWeek: string;
    statActiveThisMonth: string;
    statTotalBiographies: string;
    statPublished: string;
    statUnderReview: string;
    statRemoved: string;
    statOpenReports: string;
    statInReview: string;
    statResolvedThisWeek: string;
    sectionUsers: string;
    sectionBiographies: string;
    sectionModeration: string;
    sectionQuickActions: string;
    quickActionModeration: string;
    quickActionUsers: string;
    quickActionBiographies: string;
    quickActionPublicCatalog: string;
    quickActionReview: string;
    guardAccessDenied: string;
    guardAccessDeniedMessage: string;
    guardRedirectingIn: string;
    overviewPeriodLast7Days: string;
    overviewPeriodLast30Days: string;
    overviewParseErrorBanner: string;
    overviewKbDriftBanner: string;
    overviewKbSeedAction: string;
    overviewViewAffected: string;
    maintenanceSection: string;
    maintenanceTitle: string;
    maintenanceDescription: string;
    maintenanceEnabledLabel: string;
    maintenanceDisabledLabel: string;
    maintenanceConfirmTitle: string;
    maintenanceConfirmDetail: string;
    maintenanceLastChanged: string;
    maintenanceNever: string;
    maintenanceUnknownActor: string;
    maintenanceLoadError: string;
    maintenanceSaveError: string;
    reviewConflictTitle: string;
    reviewConflictDescription: string;
    reviewConflictCancel: string;
    reviewConflictProceed: string;
    reviewInReviewLabel: string;
    reviewUndo: string;
    reviewPassagesRemaining: string;
    reviewCauseFlagged: string;
    reviewCauseFailed: string;
    reviewCauseTextChanged: string;
    reviewCauseIncomplete: string;
    reviewChecking: string;
    reviewNoReader: string;
    reviewAssignedTo: string;
    reviewUnassigned: string;
    reviewRetry: string;
    reviewRetryStarted: string;
    reviewRetryError: string;
    reviewRetryNoCover: string;
    reviewNeedsNewCheck: string;
    reviewSeverity1: string;
    reviewSeverity2: string;
    reviewSeverity3: string;
    reviewPassageApproved: string;
    reviewPassageRejected: string;
    reviewPassageNoText: string;
    reviewPassageNotFound: string;
    reviewOpenText: string;
    reviewTextNote: string;
    reviewPhotosTitle: string;
    reviewPhotosNote: string;
    reviewPhotosError: string;
    reviewLanguageTitle: string;
    reviewLanguageText: string;
    reviewLanguageProceed: string;
    reviewExpand: string;
    reviewCollapse: string;
    reviewCausePhotos: string;
    reviewCauseAuthor: string;
    reviewCauseAfterRequest: string;
    reviewPhotoFlagged: string;
    reviewTranslate: string;
    reviewTranslateIntro: string;
    reviewTranslateReaders: string;
    reviewTranslateConfirm: string;
    reviewTranslateProgress: string;
    reviewTranslateDone: string;
    reviewTranslateMissing: string;
    reviewTranslateError: string;
    reviewTranslateNoCase: string;
    reviewTranslateRetry: string;
    reviewTranslateLabel: string;
    reviewBlocks: Record<string, string>;
    reportLockWarning: string;
    usersNoUsersFound: string;
    bioPageTitle: string;
    bioPageSubtitle: string;
    bioSearchPlaceholder: string;
    bioFilterStatus: string;
    bioFilterType: string;
    bioFilterSort: string;
    bioFilterAll: string;
    bioStatusDraft: string;
    bioStatusPublished: string;
    bioStatusUnderReview: string;
    bioStatusPdfDraft: string;
    bioStatusLockedPendingScreening: string;
    bioStatusRemoved: string;
    bioStatusSuspendedPendingVerification: string;
    bioStatusRevisionRequested: string;
    bioStatusRevisionPendingReview: string;
    bioStatusRevisionOverdue: string;
    bioTypeAll: string;
    bioTypeAutobiography: string;
    bioTypeDeceased: string;
    bioSortNewest: string;
    bioSortOldest: string;
    bioSortRecentlyPublished: string;
    bioSortMostViews: string;
    bioCountOne: string;
    bioCountOther: string;
    usersCountOne: string;
    usersCountOther: string;
    bioColTitle: string;
    bioColAuthor: string;
    bioColType: string;
    bioColStatus: string;
    bioColViews: string;
    bioColCreated: string;
    bioColPublished: string;
    bioColActions: string;
    bioActionView: string;
    bioNoResults: string;
    bioLoadError: string;
    bioPrev: string;
    bioNext: string;
    bioPageOf: string;
    bioPanelTitle: string;
    bioPanelSection1: string;
    bioPanelSection2: string;
    bioPanelSection3: string;
    bioPanelAuthor: string;
    bioPanelEmail: string;
    bioPanelType: string;
    bioPanelStatus: string;
    bioPanelPrivacy: string;
    bioPanelCreated: string;
    bioPanelUpdated: string;
    bioPanelShareToken: string;
    bioPanelNoContent: string;
    bioPanelOpenFull: string;
    bioPrivatePrivacy: string;
    bioFamilyPrivacy: string;
    bioPublicPrivacy: string;
    bioActionForcePublish: string;
    bioActionSetDraft: string;
    bioActionRemove: string;
    bioActionRestore: string;
    bioActionForcePublishConfirm: string;
    bioActionForcePublishDetail: string;
    bioActionSetDraftConfirm: string;
    bioActionSetDraftDetail: string;
    bioActionRemoveConfirm: string;
    bioActionRemoveDetail: string;
    bioActionRestoreConfirm: string;
    bioActionRestoreDetail: string;
    bioActionConfirm: string;
    bioActionCancel: string;
    bioNotifyForcePublished: string;
    bioNotifySetDraft: string;
    bioNotifyRemoved: string;
    bioNotifyRestored: string;
    bioActionSuccess: string;
    bioActionError: string;
    bioActionFreeze: string;
    bioActionUnfreeze: string;
    bioActionFreezeConfirm: string;
    bioActionFreezeDetail: string;
    bioActionUnfreezeConfirm: string;
    bioActionUnfreezeDetail: string;
    bioNotifyFrozen: string;
    bioNotifyUnfrozen: string;
    bioStatusFrozen: string;
  };
  publicBiographies: {
    pageTitle: string;
    pageSubtitle: string;
    searchPlaceholder: string;
    filterLanguage: string;
    filterType: string;
    filterAll: string;
    typeAutobiography: string;
    typeMemorial: string;
    provisionalMark: string;
    pioneer: string;
    featured: string;
    langAll: string;
    chaptersCount: string;
    publishedOn: string;
    readBiography: string;
    noResults: string;
    noResultsSubtitle: string;
    loading: string;
    errorLoading: string;
    untitled: string;
    unknownAuthor: string;
    featuredTitle: string;
    mostReadTitle: string;
    discoverTitle: string;
    signIn: string;
    startBiography: string;
    viewsCount: string;
    langOriginal: string;
    /** Label before edition language chips on a catalogue card. */
    availableIn: string;
    /** Accessible name for the “+N” overflow chip. */
    moreLanguagesAria: string;
  };
  pwa: {
    installBannerText: string;
    installButton: string;
    dismissButton: string;
    iosInstallText: string;
  };
  meta: {
    tagline: string;
  };
  notifications: {
    title: string;
    empty: string;
    markAllRead: string;
    markAsRead: string;
    unreadCount: string;
    open: string;
    justNow: string;
    biographyAutoPublished: string;
    reviewAssigned: string;
  };
  errors: {
    title: string;
    description: string;
    tryAgain: string;
    goToDashboard: string;
  };
  settings: {
    biographyType: {
      label: string;
      autobiography: string;
      memorial: string;
    };
    coverMode: {
      label: string;
      graphic: string;
      photo: string;
      noPhotoWarning: string;
    };
    slug: {
      label: string;
      helper: string;
      duplicateError: string;
    };
    coverPreview: string;
    noCoverPhoto: string;
    goToPhotos: string;
  };
  onboardingWizard: {
    stepProgress: string;
    typeSubtitle: string;
    accountModelInfo: string;
    legalSubtitle: string;
    pathTitle: string;
    pathSubtitle: string;
    pathHint: string;
    publishReadyDescription: string;
    skipForNow: string;
    startTour: string;
    resumeIntro: string;
    resumeIntroDescription: string;
    reviewIntro: string;
    tourCompleted: string;
    tourSkip: string;
    tourNext: string;
    tourBack: string;
    tourFinish: string;
    tourStepOptional: string;
    tourTryStep: string;
    tryActionHint: string;
  };
  onboardingTour: {
    sectionsOverviewTitle: string;
    sectionsOverviewDesc: string;
    bookTitleTitle: string;
    bookTitleDesc: string;
    privacyTitle: string;
    privacyDesc: string;
    editorToolsTitle: string;
    editorToolsDesc: string;
    echoPanelTitle: string;
    echoPanelDesc: string;
    editSectionTitle: string;
    editSectionDesc: string;
    chapterTitleTourTitle: string;
    chapterTitleTourDesc: string;
    aiCreditsTitle: string;
    aiCreditsDesc: string;
    echoVoiceTitle: string;
    echoVoiceDesc: string;
    echoVoiceFreeflowTitle: string;
    echoVoiceFreeflowDesc: string;
    notesTitle: string;
    notesDesc: string;
    photosTitle: string;
    photosDesc: string;
    importTextTitle: string;
    importTextDesc: string;
    exportTextTitle: string;
    exportTextDesc: string;
    bookStructureTitle: string;
    bookStructureDesc: string;
    reviewPublicationTitle: string;
    reviewPublicationDesc: string;
    freeflowEditorTitle: string;
    freeflowEditorDesc: string;
    echoBubbleTitle: string;
    echoBubbleDesc: string;
    publishImportTitle: string;
    publishImportDesc: string;
    publishFinalTitle: string;
    publishFinalDesc: string;
    publishExportTitle: string;
    publishExportDesc: string;
    mobileMenuTitle: string;
    mobileMenuDesc: string;
    mobileSidebarOverviewHint: string;
    permanenceSelfTitle: string;
    permanenceSelfDesc: string;
    permanenceMemorialTitle: string;
    permanenceMemorialDesc: string;
  };
  echo: {
    hubEmpty: string;
    resumeBiography: string;
    resumeButton: string;
    newGuided: string;
    newImport: string;
    newPublishOnly: string;
    myBiographies: string;
    pickBiography: string;
    untitledBiography: string;
    inputPlaceholder: string;
    statusListening: string;
    statusSpeaking: string;
    statusThinking: string;
    statusFormulatingReply: string;
    statusWelcome: string;
    statusReady: string;
    statusVoiceMuted: string;
    statusPreparingReply: string;
    statusReadingMessage: string;
    statusWriting: string;
    statusWaitingLines: string[];
    statusStillWorking: string;
    statusSlowApology: string;
    statusLoadingHistory: string;
    statusLoadingOlder: string;
    errorGeneric: string;
    /** Preferenza IA spenta: riquadro Echo e codice ai_features_disabled. */
    aiFeaturesDisabled: string;
    goToSettings: string;
    errorRateLimitBurst: string;
    errorRateLimitDaily: string;
    errorNotAvailableForEdition: string;
    openEcho: string;
    closeEcho: string;
    assistantBar: string;
    panelEnlarge: string;
    panelReduce: string;
    panelOpen: string;
    panelClose: string;
    aiToolsMenu: string;
    changePath: string;
    changePathTitle: string;
    changePathDescription: string;
    exportBeforeChange: string;
    confirmPathChange: string;
    onboardingWelcome: string;
    pathChanged: string;
    concentrationMode: string;
    exitConcentration: string;
    consultEcho: string;
    stopSpeaking: string;
    microphone: string;
    recLabel: string;
    recordingStopSend: string;
    recordingElapsed: string;
    recordingLimitWarning: string;
    recordingLimitReached: string;
    voiceRetryTranscription: string;
    voiceErrorPermission: string;
    voiceErrorEmpty: string;
    voiceErrorNetwork: string;
    voiceErrorServer: string;
    voiceErrorExpired: string;
    voiceErrorTooLong: string;
    voiceErrorLimitBurst: string;
    voiceErrorLimitDaily: string;
    savedRecordingTitle: string;
    savedRecordingDetail: string;
    savedRecordingDelete: string;
    savedRecordingDeleteConfirm: string;
    savedRecordingKeep: string;
    muteVoice: string;
    unmuteVoice: string;
    speakingBanner: string;
    activeSectionContext: string;
    sectionSwitchPrefix: string;
    icebreakerHint: string;
    icebreakerGuideHint: string;
    icebreakerDefaultSection: string;
    usageGuide: string;
    usageGuideIcebreaker: string;
    insertDraftPrompt: string;
    insertDraftConfirm: string;
    insertDraftDismiss: string;
    insertDraftDone: string;
    insertDraftCardTitle: string;
    insertDraftCardSubtitle: string;
    insertDraftLater: string;
    insertDraftShowPreview: string;
    insertDraftHidePreview: string;
    insertDraftReady: string;
    insertDraftSectionMismatch: string;
    insertDraftSuccessTitle: string;
    insertDraftSuccessBody: string;
    insertDraftOpenEditor: string;
    insertDraftDialogTitle: string;
    insertDraftDialogDescription: string;
    insertDraftContinueChat: string;
    insertDraftPendingBadge: string;
    insertDraftReplaceCardTitle: string;
    insertDraftReplaceCardSubtitle: string;
    insertDraftReplaceConfirm: string;
    insertDraftReplacedLabel: string;
    insertDraftReplaceAllCardTitle: string;
    insertDraftReplaceAllCardSubtitle: string;
    insertDraftReplaceAllConfirm: string;
    insertDraftReplaceMissing: string;
    insertDraftLocked: string;
    undoLastChange: string;
    undoLastChangeHint: string;
    loadOlderMessages: string;
    earlierConversations: string;
    loadingOlderMessages: string;
    icebreakerPools: EchoIcebreakerPoolsByContext;
  };
  textLanguage: {
    label: string;
    hint: string;
    interfaceLabel: string;
    searchPlaceholder: string;
    regionLabel: string;
    regionHint: string;
    noResults: string;
    pdfUnavailableTitle: string;
    pdfUnavailableBody: string;
    declaration: string;
    confirmPublication: string;
    heldForOriginal: string;
    originalNotPublished: string;
    translationIdentical: string;
    toolbarButton: string;
    toolbarAria: string;
  };
  translate: {
    menuItem: string;
    title: string;
    instructions: string;
    existingTitle: string;
    open: string;
    originalRevised: string;
    startCopy: string;
    startBlank: string;
    startImport: string;
    create: string;
    creating: string;
    notPublishedHint: string;
    languageLabel: string;
    bannerWriting: string;
    bannerOpenOriginal: string;
    bannerManualOnly: string;
    bookStructureReminder: string;
    driftMessage: string;
    driftConfirm: string;
    originalUnpublishedNote: string;
    identicalSections: string;
    identicalSectionOne: string;
    managedByOriginal: string;
    coverMissingOnOriginal: string;
    noticeTitle: string;
    noticeUnderstood: string;
    photoCaptionsReminder: string;
    deleteEdition: string;
    deleteEditionConfirm: string;
    deleteEditionConfirmBody: string;
    errorInvalidLanguage: string;
    errorNotFound: string;
    errorForbidden: string;
    errorOriginalIsEdition: string;
    errorFrozen: string;
    errorOriginalNotPublished: string;
    errorLanguageAlreadyPresent: string;
    errorGeneric: string;
    statusDraft: string;
    statusPublished: string;
    statusOther: string;
    importTitle: string;
    importDescription: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    common: {
      loading: 'Loading...',
      saving: 'Saving...',
      saved: 'Saved',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      create: 'Create',
      back: 'Back',
      close: 'Close',
      confirm: 'Confirm',
      signOut: 'Sign out',
    },
    textLanguage: {
      label: 'Language of the text',
      toolbarButton: 'Language',
      toolbarAria: 'Language of the text: {name}',
      hint: 'The language this biography is written in. It is not the language of the menus.',
      interfaceLabel: 'Interface language',
      searchPlaceholder: 'Search by name or code',
      regionLabel: 'Region (optional)',
      regionHint: 'For example BR for Brazilian Portuguese.',
      noResults: 'No language matches.',
      pdfUnavailableTitle: 'This writing has no PDF yet',
      pdfUnavailableBody: 'The print file does not cover this writing yet. The text stays readable here and can be exported as text. Read it and confirm that this is the version you want to publish.',
      declaration: 'I have read the text and I confirm that this is the version I want to publish.',
      confirmPublication: 'Confirm and run screening',
      heldForOriginal: 'Screening passed. The translation will be published when the original is published.',
      originalNotPublished: 'You can send the translation once the original is published.',
      translationIdentical: 'The text is identical to the original: write the translation before sending it.',
    },
    translate: {
      menuItem: 'Translate into another language',
      title: 'Translate',
      instructions:
        'Translate your story into another language. You do the translation, or someone you trust: Biography Library does not translate for you and does not correct the translated text, because only the person who wrote it knows what they meant. The usual way is to import from a file a translation that is already ready and already reread, as with a normal import; alternatively you can start from a copy of the original or from a blank page and write or paste the text yourself. In the editor you can tidy it by hand: chapters, bold, italic and the other toolbar tools. There is neither the grammar check nor the assistant. The translation is a second edition of the same story: you edit it whenever you want, it goes through the same check as the original before it is published, and it appears beside the original. If you use an automatic translation program, reread everything carefully before importing: the published text carries your name.',
      existingTitle: 'Existing editions',
      open: 'Open',
      originalRevised: 'Original revised after the translation',
      startCopy: 'Start from a copy of the original',
      startBlank: 'Start from a blank page',
      startImport: 'Import a translation that is already ready',
      create: 'Create the translation',
      creating: 'Creating…',
      notPublishedHint: 'You can start a translation when your story is published',
      languageLabel: 'Language',
      bannerWriting: 'You are writing the {language} translation of “{title}”',
      bannerOpenOriginal: 'Open the original',
      bannerManualOnly:
        'Here the text is imported already translated and already reread, and tidied by hand: chapters, bold, italic and the other editor tools. In a translation there is neither the grammar check nor the assistant.',
      bookStructureReminder:
        'In the original these are filled in: {parts}. In this translation they are not yet.',
      driftMessage:
        'The original was revised after this translation was last aligned. Check whether the translation needs updating.',
      driftConfirm: 'I have checked; it is aligned',
      originalUnpublishedNote:
        'The original is not published: you can write, but you can only submit the translation when it is published again.',
      identicalSections: '{count} sections are still identical to the original',
      identicalSectionOne: '1 section is still identical to the original',
      managedByOriginal: 'Managed by the original',
      coverMissingOnOriginal:
        'This translation uses the cover of the original, but the original has none. Add one in the original story, then come back here.',
      noticeTitle: 'You are writing a translation',
      noticeUnderstood: 'Got it',
      photoCaptionsReminder:
        'Photo captions still to translate: {missing} of {total}',
      deleteEdition: 'Delete this translation',
      deleteEditionConfirm: 'Delete this translation?',
      deleteEditionConfirmBody:
        'The translation will be deleted for good, with its PDF and its other files. If it is published, readers will no longer find it. The original and its photos are not touched.',
      errorInvalidLanguage: 'That language is not accepted for the text.',
      errorNotFound: 'The original story was not found.',
      errorForbidden: 'You cannot create a translation of this story.',
      errorOriginalIsEdition: 'You can only translate an original, not another translation.',
      errorFrozen: 'This story is frozen and cannot be translated.',
      errorOriginalNotPublished: 'You can start a translation when your story is published.',
      errorLanguageAlreadyPresent: 'A version in this language already exists.',
      errorGeneric: 'Could not create the translation. Please try again.',
      statusDraft: 'Draft',
      statusPublished: 'Published',
      statusOther: 'In progress',
      importTitle: 'Import translated text',
      importDescription:
        'Upload a file or paste a text that is already translated and already reread. In the editor you tidy it by hand; there is neither the grammar check nor the assistant.',
    },
    nav: {
      demoBiographies: 'Demo biographies',
      myBiography: 'My biography',
      workspace: 'Workspace',
      dashboard: 'Home',
      biography: 'Biography',
      settings: 'Settings',
      logout: 'Logout',
      admin: 'Admin',
      reviewer: 'Reviewer',
      notifications: 'Notifications',
      darkMode: 'Dark mode',
      decreaseFontSize: 'Decrease font size',
      increaseFontSize: 'Increase font size',
      signOut: 'Sign out',
    },
    auth: {
      login: 'Login',
      register: 'Register',
      email: 'Email',
      password: 'Password',
      name: 'Name',
      confirmPassword: 'Confirm Password',
      alreadyHaveAccount: 'Already have an account?',
      dontHaveAccount: "Don't have an account?",
      signIn: 'Sign in',
      signUp: 'Sign up',
      loggingIn: 'Signing in...',
      creatingAccount: 'Creating account...',
      welcomeBack: 'Welcome back',
      createYourAccount: 'Create your account',
      registerSubtitle: 'Start preserving and sharing life stories today',
      fullName: 'Full name',
      yourName: 'Your name',
      emailPlaceholder: 'you@example.com',
      enterPassword: 'Enter your password',
      atLeastSixChars: 'At least 10 characters',
      repeatPassword: 'Repeat your password',
      passwordsDoNotMatch: 'Passwords do not match',
      passwordMinLength: 'Password must be at least 10 characters',
      createOne: 'Create one',
      createAccount: 'Create account',
      forgotPassword: 'Forgot password?',
      forgotPasswordTitle: 'Reset your password',
      forgotPasswordSubtitle: 'Enter your email address and we\'ll send you a link to reset your password',
      forgotPasswordButton: 'Send reset link',
      forgotPasswordSending: 'Sending...',
      forgotPasswordSuccess: 'Check your email',
      forgotPasswordSuccessDetail: 'We\'ve sent a password reset link to your email address. Please check your inbox.',
      backToLogin: 'Back to login',
      resetPassword: 'Reset password',
      resetPasswordTitle: 'Set a new password',
      resetPasswordSubtitle: 'Enter your new password below',
      newPassword: 'New password',
      confirmNewPassword: 'Confirm new password',
      resetPasswordButton: 'Update password',
      resetPasswordUpdating: 'Updating...',
      resetPasswordSuccess: 'Password updated',
      resetPasswordSuccessDetail: 'Your password has been updated successfully. You can now sign in with your new password.',
      resetPasswordInvalidLink: 'Invalid or expired link',
      resetPasswordInvalidLinkDetail: 'This password reset link has expired or already been used. Please request a new one.',
      resetPasswordRequestNew: 'Request a new reset link',
      resetPasswordVerifying: 'Verifying your reset link...',
      atLeastEightChars: 'At least 10 characters',
      verifyEmailTitle: 'Verify your email',
      verifyEmailSubtitle: 'We\'ve sent a verification email to your address. Please check your inbox and click the link to activate your account.',
      verifySentTo: 'We sent a confirmation link to',
      verifyEmailDetail: 'Didn\'t receive the email? Check your spam folder or resend it below.',
      verifyEmailLinkSent: 'We\'ve sent you a confirmation link. Click the link in the email to activate your account.',
      verifyEmailAutoUpdate: 'This page will update automatically once confirmed.',
      verifyEmailChecking: 'Checking...',
      verifyEmailAlreadyConfirmed: 'I\'ve already confirmed, sign me in',
      verifyEmailConfirmedTitle: 'Email confirmed!',
      verifyEmailConfirmedDetail: 'Your account has been verified. Redirecting to Home...',
      verifyEmailFailedTitle: 'Verification failed',
      verifyEmailFailedDetail: 'The confirmation link has expired or has already been used. Please request a new one.',
      verifyEmailResendSuccessInline: 'Email sent! Check your inbox.',
      verifyEmailDidntReceive: 'Didn\'t receive the email? Send it again',
      resendVerification: 'Resend verification email',
      resendVerificationSending: 'Sending...',
      resendVerificationSuccess: 'Verification email sent',
      useAnotherEmail: 'Use another email address',
      resendCooldown: 'Resend in {seconds}s',
      resendNewConfirmEmail: 'Send new confirmation email',
      invalidCredentials: 'Email or password not correct. Check them and try again.',
      emailNotVerified: 'Email not verified',
      emailNotVerifiedDetail: 'Please verify your email address to access Home.',
      mustAcceptTerms: 'Required — you must accept the terms to continue',
      accountSuspended:
        'Your account has been suspended. If you think this is a mistake, reply to the email you received.',
      registrationLanguage: 'Your language',
      registrationLanguageHint:
        'Emails, onboarding, and the app interface will use this language. This choice cannot be changed later.',
      registrationLanguageAlertTitle: 'Language cannot be changed later',
      registrationLanguageAlertMessage:
        'The language you select will be used for emails, onboarding, and the entire app. After registration you will not be able to change it.',
      passwordRequirementsTitle: 'Password requirements',
      passwordReqMinLength: 'At least 10 characters',
      passwordReqLowercase: 'One lowercase letter (a-z)',
      passwordReqUppercase: 'One uppercase letter (A-Z)',
      passwordReqDigit: 'One digit (0-9)',
      passwordReqSymbol: 'One symbol (for example ! ? # %)',
      passwordMissingPrefix: 'Missing: ',
      passwordMissingConjunction: ' and ',
      passwordMissingMinLength: 'at least 10 characters',
      passwordMissingLowercase: 'a lowercase letter',
      passwordMissingUppercase: 'an uppercase letter',
      passwordMissingDigit: 'a digit',
      passwordMissingSymbol: 'a symbol (for example ! ? # %)',
      passwordValid: 'Valid password',
      passwordPwned:
        'This password appears in lists of compromised passwords: please choose another one',
      passwordWeakCharacters:
        'Password must include at least one lowercase letter, one uppercase letter, one digit, and one symbol',
      passwordWeakGeneric: 'The password does not meet all security requirements',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
    },
    waitlist: {
      landingTitle: 'Join the waitlist',
      landingLead:
        'Register and join our waitlist. We will open the platform gradually based on registration date: if you want to be among the pioneers of Biography Library, sign up now.',
      landingBeta: 'The platform is in beta: some parts may not work correctly.',
      alreadyHaveAccess: 'Already have access? Sign in',
      holdingTitle: 'You are on the waitlist',
      holdingLead:
        'We will open access gradually, starting with the earliest registrations. You will receive an email when it is your turn. You will not need to register again.',
      registeredOn: 'You registered on {date}.',
      holdingBeta: 'The platform is in beta: some parts may not work correctly.',
      betaBanner: 'Biography Library is in beta. Some parts may not work correctly.',
      localSaveBanner: 'After every writing session, save a copy on your computer.',
      exportHint: 'In the editor, open Export and download a UTF-8 text file and a PDF.',
      loginNotice:
        'Biography Library is in beta. Some parts may not work correctly. After every writing session, save a copy on your computer. In the editor, open Export and download a text file and/or a PDF.',
      loginNoticeClose: 'I understand',
    },
    accountSettings: {
      language: 'Language',
      languageLockedHint: 'Chosen at registration and cannot be changed.',
      appearance: 'Appearance',
      fontSize: 'Font size',
      fontSizeSmall: 'Small (90%)',
      fontSizeNormal: 'Normal (100%)',
      fontSizeLarge: 'Large (115%)',
      fontSizeExtraLarge: 'Extra-large (130%)',
      aiFeatures: 'AI features',
      aiFeaturesDescription:
        'Echo and the writing tools. Turning them off erases Echo’s memory for all your biographies.',
      aiFeaturesPurgeRetry:
        'AI features are off, but Echo’s memory could not be fully erased. Please try again.',
      account: 'Account',
      dangerZone: 'Danger zone',
    },
    dashboard: {
      title: 'My Biographies',
      createBiography: 'Create New Biography',
      noBiographies: 'Start preserving your story',
      noBiographiesSubtitle: 'Create your first biography to get started',
      totalBiographies: 'Total Biographies',
      wordsWritten: 'Words Written',
      completedSections: 'Completed Sections',
      lastUpdated: 'Last Updated',
      draft: 'Draft',
      sectionsComplete: 'Sections Complete',
      finalVersion: 'Final Version',
      statusRemoved: 'Removed',
      private: 'Private',
      family: 'Family',
      public: 'Public',
      welcome: 'Welcome',
      yourWorkspace: 'Your biography workspace',
      yourBiographies: 'Your Biographies',
      tryAgain: 'Try Again',
      drafts: 'Drafts',
      status: 'Status',
      visibility: 'Visibility',
      progress: 'Progress',
      statusPublished: 'Published',
      statusUnderReview: 'Under review',
      statusPdfDraft: 'PDF draft',
      statusLockedPendingScreening: 'Pending screening',
      statusSuspendedPendingVerification: 'Suspended pending verification',
      statusRevisionRequested: 'Revision requested',
      statusRevisionPendingReview: 'Revision pending review',
      statusRevisionOverdue: 'Revision overdue',
      underReviewMessage: 'Our team is reviewing your biography. You will be notified of the outcome.',
      untitledBiography: 'Untitled Biography',
      goToWorkspace: 'Go to Workspace',
      continueWriting: 'Continue writing',
      startWriting: 'Start',
      continueLastSection: 'Continue Last Section',
      updateAvailabilityMessage: 'You can add a new chapter to your biography once a year to capture what has changed in your life.',
      oneBiographyLimit: 'You already have a biography. Each account is limited to one biography to maintain focus and quality.',
      nextChapterAvailableNow: 'You can add a new chapter to your biography now.',
      nextChapterAvailableOn: 'Next chapter available on {date}.',
      nextChapterCooldownDays: '{days} days until you can add a new chapter.',
    },
    biography: {
      newBiography: 'New Biography',
      biographyTitle: 'Biography Title',
      titlePlaceholder: 'e.g., My story — you can change the title later',
      selectLanguage: 'Content Language',
      privacyLevel: 'Privacy Level',
      createButton: 'Create Biography',
      creating: 'Creating...',
      deleteTitle: 'Delete Biography',
      deleteMessage: 'Are you sure you want to delete this biography? This action cannot be undone.',
      deleting: 'Deleting...',
      sections: 'Sections',
      todos: 'To-Do',
      notes: 'Notes',
      aiSuggestions: 'AI Suggestions',
      aiTimeout: 'The AI is taking too long. Please try again.',
      shareLink: 'Share Link',
      export: 'Export',
      exporting: 'Exporting...',
      continueWriting: 'Continue Writing',
      untitled: 'Untitled',
      updated: 'Updated',
      startDescription: 'Start a new biography to capture and preserve a life story.',
      onlyYouCanAccess: 'Only you can access',
      shareWithFamily: 'Share with verified family members',
      anyoneWithLink: 'Anyone with link can view',
      enterTitle: 'Please enter a title',
      failedToCreate: 'Failed to create biography',
      notFound: 'Biography not found.',
      returnToDashboard: 'Return to Home',
      startWritingButton: 'Start Writing',
      titleLabel: 'Title',
      privacyLabel: 'Privacy',
      subjectNameLabel: 'Protagonist name',
      subjectNamePlaceholder: 'e.g., Francesco Brignole',
      writerNameLabel: 'Writer name',
      writerNamePlaceholder: 'Your name as the author',
      writtenBy: 'Written by',
      memorialDetailsSubtitle: 'Who is this biography about, and who is writing it?',
      addAuthorName: 'Add author name…',
    },
    writingModeOnboarding: {
      stepTitle: 'How would you like to write?',
      stepSubtitle: 'Choose how you want to start your biography. You can always export and re-import your content later.',
      writeHereTitle: 'Write inside Biography Library',
      writeHereDescription: 'Compose your biography directly here. We will guide you through chapters, or you can write freely.',
      guidedChaptersLabel: 'Guide me through chapters',
      guidedChaptersDescription: 'Structured approach: childhood, family, education, career, and more — one chapter at a time.',
      freewritingLabel: 'I\'ll write freely',
      freewritingDescription: 'Open writing. No fixed structure. Write or dictate in your own style.',
      importTitle: 'Import an existing text',
      importDescription: 'You already have a written biography or document. Import it and use Biography Library as your archive.',
      continueButton: 'Start Writing',
      backButton: 'Back',
    },
    modeSwitchWarning: {
      step1Title: 'Warning: switching mode will delete your current content',
      step1Message: 'If you switch from {from} to {to}, all the text you have written in {from} will be permanently deleted. This action cannot be undone.',
      step1Confirm: 'I understand, continue',
      step2Title: 'Export your content before switching',
      step2Message: 'Before deleting your {from} content, we strongly recommend exporting it. You can then re-import it into the new mode.',
      step2ExportButton: 'Export my content now (.txt and .docx)',
      step2SkipButton: 'I already have a copy, skip export',
      step2Exporting: 'Exporting...',
      step3Title: 'Permanently delete {from} content?',
      step3Message: 'You are about to permanently delete all your {from} content. This cannot be recovered.',
      step3Checkbox: 'I understand that my content will be deleted and this cannot be undone.',
      step3Confirm: 'Delete and switch mode',
      step3Cancel: 'Keep my content, go back',
      step3Deleting: 'Deleting...',
      fromSections: 'sections',
      fromFreeflow: 'free writing',
      toSections: 'sections',
      toFreeflow: 'free writing',
      goBack: 'Go back',
    },
    exportDialog: {
      title: 'Export Biography',
      description: 'Choose the format. The whole page is exported.',
      exportReviewLocked: 'Export is paused while the biography is being reviewed. You can download it again when the review is finished.',
      pdfPreview: 'PDF preview',
      previewAction: 'Preview',
      previewGenerating: 'Generating preview...',
      pdfNotice: 'PDF export is only available once the biography has been completed and approved. You can export in TXT, RTF, and DOCX formats in the meantime.',
      formatLabel: 'Export format',
      contentLabel: 'Content selection',
      allSections: 'Full biography (all sections)',
      completedSections: 'Completed sections only',
      customSections: 'Select specific sections',
      additionalOptions: 'Additional options',
      separateFiles: 'Split into separate files per section (.zip archive)',
      includeNotesTodos: 'Include notes and reminders',
      cancel: 'Cancel',
      export: 'Export',
      exporting: 'Exporting...',
      noSectionsError: 'No sections to export.',
      exportError: 'Export error. Please try again.',
      fontLoadError: 'Font not available — export aborted. Please reload the page and try again.',
      pdfFormat: 'PDF - Complete formatted document',
      pdfB5Standard: 'PDF B5 (176×250mm)',
      txtFormat: 'TXT - Plain text without formatting',
      rtfFormat: 'RTF - Text with basic formatting',
      docxFormat: 'DOCX - Word document',
      emptySection: '(empty)',
      createdWith: 'Created with Biography Library',
      allRightsReserved: '© {year} all rights reserved',
      preface: 'Preface',
      epilogue: 'Epilogue',
      acknowledgements: 'Acknowledgements',
      specificCredits: 'Credits',
      backCoverDescription:
        'This biography was managed with Biography Library, the digital archive of human memory that freely offers the tools to create and preserve your own story or that of a loved one.',
      backCoverPropertyStatement:
        'The text of this biography is the exclusive property of the author, who retains all rights to pursue any unauthorized use, including use for AI training purposes.',
      backCoverAiStatement:
        "Biography Library prohibits the use of content hosted on its servers for text mining, AI training or machine learning, pursuant to the Swiss Copyright Act (CopA/LDA) and the author's exclusive right of use under Swiss law.",
      backCoverFooter: 'Biography Library · biographylibrary.org',
      rightsReserved: "All rights reserved.",
      rightsLicensed: "Some rights reserved: {license}.",
      backCoverLicenseStatement: "The text of this biography belongs to its author, who shares it under the licence shown above. Anyone who uses it must respect its terms; any other use requires the author's permission. Licence text:",
      unprintableCharacters: "The book cannot print these characters: {characters}. They will be missing from the PDF, but they stay online and in the Word and text files.",
      photoUnavailable: "A photo could not be downloaded, so the book was not created. Check your connection and try again. If it happens again, upload the photo once more in the Photos section.",
      bookPartsUnavailable: "The dedication, preface or other parts of the book could not be read, so the book was not created. Please try again.",
      noCoverPhotoWarning: 'A cover photo is required to generate the PDF. Upload a photo and tag it as cover in the Photos section.',
      pdfDraftNotice: 'This is a draft proof PDF. It reflects the current state of your biography and lets you verify layout and content before submitting for review.',
      draftIterationNone: 'No draft PDF generated yet. Exporting will create your first draft.',
      pdfLayoutProofNotice: 'This PDF is a layout proof: use it to check layout and content. It is not saved as a review draft and does not count as a round.',
      draftIterationCurrent: 'Draft {n} already generated. Exporting will create draft {next}.',
      draftIterationWarning: 'You have already generated {n} draft PDFs. Consider submitting for review soon.',
      draftLimitReached: 'You have reached the maximum number of draft PDFs for this biography. Submit for review before generating more.',
      draftPhaseRequiredBeforeDraft:
        'Start the PDF review phase from the editor (Start PDF review) before downloading watermarked drafts.',
      finalDraftConfirmTitle: 'Generate Third and Final Draft',
      finalDraftConfirmDescription: 'This is your third and final draft. No further draft revisions will be allowed after this export. Make sure your biography is ready before proceeding.',
      draftAiReviewTitle: 'Final check before print',
      draftAiQuality: 'Quality: {n}/5',
      draftAiUnavailable: 'Final check unavailable. You can still approve the PDF; compliance screening will run separately.',
      draftAiSeverity3Block: 'Advisory flags only — they do not block approval. Compliance screening decides publication.',
      draftAiStrengths: 'Strengths',
      draftAiSuggestions: 'Suggestions',
      draftAiSuggestionNarrative: 'Narrative',
      draftAiSuggestionCompleteness: 'Completeness',
      draftAiSuggestionClarity: 'Clarity',
      draftAiSuggestionStyle: 'Style',
      draftAiFeedbackUnavailable: 'Final check could not run for this export.',
      draftRecordUnavailable: 'Could not record this draft round. Try downloading again.',
      preprintCheckHint: 'When you are done editing, run one final quality check on the whole text. It does not block approval.',
      preprintCheckAction: 'Final check before print',
      preprintCheckRunning: 'Checking…',
      preprintCheckWaiting: 'The check is in progress — keep this window open.',
      preprintAlreadyChecked: 'This version of the text was already checked.',
      preprintLimitExhausted: 'You have reached the limit of final checks for this biography in the last 30 days.',
      preprintPartOf: 'part {n} of {m}',
    },
    sectionTitles: {
      childhood: 'Childhood & Early Years',
      family: 'Family Background',
      education: 'Education',
      career: 'Career & Work',
      'life-events': 'Important Life Events',
      relationships: 'Relationships & Love',
      challenges: 'Challenges & Lessons Learned',
      passions: 'Passions & Hobbies',
      legacy: 'Legacy & Final Thoughts',
      freeflow: 'Free-flow text',
      title_and_names: 'Title and names',
      final_version: 'Final version',
      dedication: 'Dedication',
      epigraph: 'Epigraph',
      preface: 'Preface',
      epilogue: 'Epilogue',
      acknowledgements: 'Acknowledgements',
      specific_credits: 'Specific credits',
      photo_captions: 'Photo captions',
      life_events: 'Life events',
      relations: 'Relations',
    },
    sections: {
      earlyYears: 'Early Years',
      family: 'Family Background',
      education: 'Education',
      career: 'Career',
      relationships: 'Relationships',
      achievements: 'Achievements',
      challenges: 'Challenges',
      hobbies: 'Hobbies & Interests',
      legacy: 'Legacy',
      noContent: 'This section is empty',
      noContentHint: 'Start writing or use AI suggestions to help you get started',
      startWriting: 'Start writing your story here...',
    },
    ai: {
      suggestions: 'Suggestions',
      improve: 'Improve Writing',
      expand: 'Expand Content',
      grammar: 'Check Grammar',
      guidedPrompt: 'Get Writing Prompts',
      generating: 'Generating...',
      noSuggestions: 'Select a section to get AI suggestions',
    },
    editor: {
      authorCheck: {
        show: 'Show',
        hide: 'Hide',
        title: 'A few points to look at before publishing',
        intro: 'The automatic check has some minor doubts, so your biography has not been published yet. You can change these points and send it again, or ask a person to read it as it is.',
        photo: 'Photo',
        cover: 'Cover photo',
        resend: 'Send again',
        ask: 'Ask for a review',
        asked: 'Request sent. A person will read your biography and we will let you know.',
        textChanged: 'The biography has changed since the last check. Send it again.',
      },
      checkGrammar: 'Check Grammar',
      needHelp: 'Need help?',
      summarize: 'Summarize',
      aiOn: 'AI On',
      aiOff: 'AI Off',
      chars: 'chars',
      startWritingAbout: 'Start writing about',
      markAsTodo: 'Mark as TODO',
      grammarStyle: 'Grammar & Style',
      analyzingWithAi: 'Analyzing with AI...',
      lookingGood: 'Looking good!',
      noGrammarIssues: 'No grammar or style issues found.',
      suggestionsFound: 'suggestion(s) found',
      original: 'Original',
      suggestion: 'Suggestion',
      accept: 'Accept',
      reject: 'Reject',
      applied: 'Applied',
      dismissed: 'Dismissed',
      unsaved: 'Unsaved',
      saveFailed: 'Save failed',
      todoItems: 'TODO Items',
      signInForAi: 'You must be signed in to use AI features. Please refresh the page.',
      failedGrammar: 'Failed to check grammar',
      grammarUnavailableForLanguage: 'Grammar check is not available for this language',
      selectParagraphForGrammar: 'Select with the mouse or the keyboard the passage you want to check, then press Check Grammar again. Only the selected text is sent to the AI: the rest of your writing is not analyzed.',
      grammarSelectionTitle: 'Select the text to check',
      grammarSelectionTooLong: 'You selected {count} characters; the grammar check works on up to {max}. Select a shorter passage, for example one paragraph, and try again. Nothing was sent to the AI.',
      grammarSelectionGotIt: 'Got it',
      grammarApplyFailed: 'I could not apply this correction: the text has changed or the passage is no longer selected. Select it again and check it again, or edit by hand.',
      editorMode: 'Editor Mode',
      conversationMode: 'Conversation Mode',
      publishedChapterNotice: 'This chapter is published and cannot be edited.',
      freeFlowTab: 'One page',
      sectionsTab: 'Chapters',
      chaptersEmpty: 'Chapters appear here when you mark a chapter title.',
      addChapter: 'Add a chapter',
      newChapterTitle: 'Chapter',
      tools: 'Tools',
      freeFlowReadOnly: 'The page (read only)',
      importFreeFlowHint: 'Paste or upload the text as it is. Headings become chapters on the one page. Nothing is split into fixed life sections.',
      importSaveTo: 'Save to',
      importDestinationFreeFlow: 'The page',
      importFieldNotEmpty: 'This field already contains text. What would you like to do?',
      importReplace: 'Replace',
      importAddAtEnd: 'Add at the end',
      exportModeFreeFlow: 'The whole page is exported.',
      exportModeSections: 'The whole page is exported.',
      bookStructureTitle: 'Book Structure',
      bookStructureAuthorCopyrightPage:
        'Include short author credits page before the title leaf (PDF). Full legal statement remains on back cover.',
      bookStructureAuthorCopyrightPageShort: 'Author copyright page',
      bookStructureFrontMatter: 'Front matter',
      bookStructureBackMatter: 'Back matter',
      bookStructureDedication: 'Dedication',
      bookStructureEpigraph: 'Epigraph',
      bookStructureEpigraphQuote: 'Quote',
      bookStructureEpigraphSource: 'Attribution',
      bookStructurePreface: 'Preface / Incipit',
      bookStructureEpilogue: 'Epilogue',
      bookStructureAcknowledgements: 'Acknowledgements',
      bookStructureCredits: 'Specific credits',
      bookStructureDedicationPlaceholder: 'e.g. "To my mother"',
      bookStructureEpigraphQuotePlaceholder: 'Quote text…',
      bookStructureEpigraphSourcePlaceholder: 'Author, source…',
      bookStructurePrefacePlaceholder: 'Write the preface…',
      bookStructureEpiloguePlaceholder: 'Write the epilogue…',
      bookStructureAcknowledgementsPlaceholder: 'Write the acknowledgements…',
      bookStructureCreditPlaceholder: 'Specific credits…',
      importNoticeSectionsMode: 'The text goes onto the one page. If there is already text, you will be asked whether to replace it or add it at the end.',
      importNoticeFreeflowMode: 'The text is added to your biography as it is, keeping bold, italics and quotations. Headings become chapters in the sidebar.',
      importConflictQuestion: 'There is already text. Replace it, or add the new text at the end?',
      notSavedYet: 'Not saved yet: we will try again on our own. Keep this window open.',
      importFreeFlowReplace: 'Replace',
      importFreeFlowAppend: 'Add at the end',
      bookStructureMainText: 'Main text',
      bookStructureImportText: 'Import text',
      bookStructureImportTitle: 'Import main text',
      bookStructureImportDescription: 'Paste your text or upload a .txt file. This will replace the current main content.',
      bookStructureImportPaste: 'Paste text',
      bookStructureImportPastePlaceholder: 'Paste your text here…',
      bookStructureImportOrFile: 'or upload a file',
      bookStructureImportSelectFile: 'Select .txt file',
      bookStructureImportConfirm: 'Import',
      bookStructureImportReplaceWarning: 'The main text already contains content. Importing will replace it. Are you sure?',
      bookStructureImportReplace: 'Yes, replace',
      bookStructureImportCancel: 'Cancel',
      noChaptersWarning: 'There are no chapter titles yet. The book stays one piece. You can mark a chapter title later.',
      revisionRequired: 'Revision required. The reviewer flagged the following:',
      screeningTextChanged: 'The text changed while it was being checked, so it was not published. The review team will look at it.',
      screeningTooLong: 'The automatic screening did not cover the whole text, so a person will review it before it is published.',
      loadTextLostReadOnly:
        'The saved text does not match what the editor rebuilt. Nothing was lost. Reload the page; if it happens again, write to support.',
      textLockedForStatus: 'The text can\'t be changed while the biography is in this state.',
      reopenForNewChapter: 'Reopen to write a new chapter',
      reopenDialogTitle: 'Reopen your biography?',
      reopenDialogBody: 'While you write the new chapter your biography is not published: it disappears from the public catalog and from its public page until the new version passes the check and is published again.',
      reopenConfirm: 'Reopen',
      reopenCancel: 'Keep published',
      reopenDone: 'Your biography is open for editing again.',
      reopenCooldownToast: 'The next chapter can be written only after the waiting period.',
      revisionFlaggedPassages: 'Flagged passages',
      revisionReviewerNote: 'Reviewer note',
      revisionDismiss: 'Dismiss',
      publicationStartPdfButton: 'Start PDF review',
      publicationPdfDraftHint:
        'Download up to three watermarked PDFs from Export, then approve the final version to run automatic screening.',
      publicationApproveFinalButton: 'Approve final PDF & run screening',
      publicationExportPdf: 'Export PDF',
      publicationLegacySubmitHint:
        'For the full print-ready path (PDF drafts → automatic screening), first prepare the final version in step 1 above: “Start PDF review” then appears. You can still submit from here for a quicker check without the PDF phase.',
      reviewPublication: {
        menuItem: 'Review & Publication',
        title: 'Review & Publication',
        description: 'Complete the review workflow and export your biography as a print-ready PDF.',
        incompleteMessage:
          'The page is still empty. Write or import the biography before review and publication.',
        freeflowEmptyHint: 'Add your biography text in the editor before starting review and publication.',
        statusUnderReview: 'Under review',
        statusLockedPendingScreening: 'Screening in progress',
        underReviewHint:
          'Your biography is being reviewed. You can return here when the review is complete to continue with PDF export.',
        lockedPendingScreeningHint:
          'Your final PDF was approved and automatic screening is running. You will be notified when it completes.',
        screeningPendingHint:
          'Analysis is in progress. You can close this page: we will write to you when it is ready. If after twenty minutes you have no news, reopen the page: you will be able to run the analysis again.',
        revisionFlaggedHint:
          'Some passages were flagged. Edit the highlighted sections in the editor, then resubmit for screening when ready.',
        stepChapterOrderTitle: 'Prepare the final version',
        stepChapterOrderDesc:
          'Combine your chapters in chronological order into the final version you will review as a PDF.',
        stepChapterOrderButton: 'Prepare the final version',
        stepFreeflowPrepareTitle: 'Prepare final text for PDF',
        stepFreeflowPrepareDesc:
          'Save the text on the page as the final version so you can start watermarked PDF drafts.',
        stepFreeflowPrepareButton: 'Prepare final text',
        stepSubmitTitle: 'Quick submit (legacy)',
        stepSubmitDesc:
          'Skip the PDF draft phase and send directly for automatic screening. For print-ready PDFs, use the steps above first.',
        stepSubmitButton: 'Submit for review',
        stepPdfDraftTitle: 'Start PDF review',
        stepPdfDraftDesc:
          'Generate watermarked PDF drafts, check layout and cover, then approve the final version.',
        stepPdfDraftButton: 'Start PDF review',
        stepExportTitle: 'Export PDF draft',
        stepExportDesc: 'Download and preview your watermarked PDF draft before final approval.',
        stepExportButton: 'Open export',
        stepApproveTitle: 'Approve final PDF',
        stepApproveDesc: 'Confirm the PDF is ready and run automatic content screening.',
        stepApproveButton: 'Approve & run screening',
        approveDisabledHint:
          'Export at least one watermarked PDF draft before approving. Open Export to generate your first draft.',
        approveAiPendingHint:
          'Wait for the AI draft review to finish after exporting, or export a new draft if needed.',
        backToWriting: 'Back to writing',
        backToWritingDone: 'The biography is a draft again. The PDF review will start from the beginning.',
        textChanged: 'The text changed while the PDF was being prepared, so it was not approved. Check it and approve again.',
        finalPdfFailed: 'The final PDF could not be created. Please try again.',
        approveAiSuggestionsHint:
          'AI suggested improvements in Export. You can still approve if you are satisfied with this draft.',
        severity3BlockHint:
          'This draft contains critical issues flagged by AI. Review the feedback and export a new draft before approving.',
        publishedTitle: 'Published',
        publishedDesc: 'Your biography passed screening. You can export the final PDF at any time.',
        draftProgress: 'Drafts generated: {count}',
      },
    },
    formatting: {
      bold: 'Bold',
      italic: 'Italic',
      underline: 'Underline',
      strikethrough: 'Strikethrough',
      superscript: 'Superscript',
      subscript: 'Subscript',
      alignLeft: 'Align Left',
      alignCenter: 'Align Center',
      alignRight: 'Align Right',
      alignJustify: 'Justify',
      heading1: 'Heading 1',
      chapterTitle: 'Chapter title',
      heading2: 'Heading 2',
      heading3: 'Heading 3',
      paragraph: 'Paragraph',
      bulletList: 'Bullet List',
      numberedList: 'Numbered List',
      increaseIndent: 'Increase Indent',
      decreaseIndent: 'Decrease Indent',
      quote: 'Quote',
      horizontalRule: 'Horizontal Line',
      separator: 'Separator',
      clearFormatting: 'Clear Formatting',
      menu: 'Style',
      styleBold: 'Bold',
      styleItalic: 'Italic',
      styleTitle: 'Title',
      styleBullet: 'List •',
      styleNumber: 'List #',
      styleQuote: 'Quote',
    },
    conversation: {
      finishSection: 'Finish this section',
      send: 'Send',
      draftGenerated: 'Draft generated successfully!',
      switchToEditorToRefine: 'Switch to Editor Mode to refine your text.',
    },
    status: {
      biographyCompleted: 'Biography Completed',
      markedComplete: 'This biography is marked as complete',
      draftBiography: 'Draft Biography',
      markCompleteWhenFinished: 'Mark as complete when finished',
      markComplete: 'Mark Complete',
      markIncomplete: 'Reopen for editing',
      sectionCompletedHint: 'This section is marked complete. Click «Reopen for editing» to change it again.',
      markAsDraft: 'Mark as Draft',
      updating: 'Updating...',
      confirmCompleteTitle: 'Mark Biography as Complete?',
      confirmCompleteMessage: 'Are you sure you want to mark this biography as complete? Once marked complete, you should share it with at least one family member or executor to ensure it is preserved.',
    },
    voice: {
      startRecording: 'Start Recording',
      stopRecording: 'Stop Recording',
      recording: 'Recording...',
      transcribing: 'Transcribing...',
      notSupported: 'Voice recording not supported in this browser. Please use Chrome, Edge, or Safari.',
      permissionDenied: 'Microphone access denied. Please enable microphone permissions in your browser settings and reload the page.',
      record: 'Record',
      clearTranscript: 'Clear transcript',
      microphoneDenied: 'Microphone access denied.',
      noSpeechDetected: 'No speech detected. Try again.',
      voiceNetworkError: 'Network error. Check your connection.',
      voiceServiceUnavailable: 'Voice service unavailable.',
      microphoneNotFound: 'No microphone found.',
      voiceUnknownError: 'Voice recognition error. Try again.',
      voiceNotSupported: 'Voice input is not supported in this browser. Try Chrome or Edge.',
    },
    share: {
      publicLink: 'Public Link',
      copyLink: 'Copy Link',
      linkCopied: 'Link Copied',
      generateLink: 'Generate Share Link',
      generating: 'Generating...',
      shareDescription: 'Generate a shareable link for this biography',
      publicViewDescription: 'Anyone with this link can view the biography',
      familyViewDescription: 'Share this link with family members',
      copied: 'Copied',
      copy: 'Copy',
      visibilityDialogSubtitle: 'Choose who can read this biography. It is private by default.',
      privateModeDescription:
        'Only you can read this biography while writing and in your personal archive. It never appears in the public catalogue or via shared links.',
      familyModeDescription:
        'Anyone who has the link below can read this biography, without needing an account or signing in. It does not appear in the public catalogue.',
      publicModeDescription:
        'Once published, this biography appears in the public catalogue and can be read by anyone under the open license you choose.',
      defaultBadge: 'Default',
    },
    view: {
      accessDenied: 'Access Denied',
      notAvailable: 'This biography is not available for viewing.',
      returnHome: 'Return Home',
      downloadPdf: 'Download PDF',
      downloadRtf: 'Download RTF',
      downloadTxt: 'Download TXT',
      downloadDocx: 'Download DOCX',
      by: 'By',
      writtenBy: 'Written by',
      preservingStories: 'Because every life deserves to be remembered',
      tokenMissing: 'Access token is missing',
      notFoundOrDenied: 'Biography not found or access denied',
      biographyPrivate: 'This biography is private',
      archivedBanner: 'This biography has been archived.',
      provisionalMark: 'In the first 30 days',
      pioneerNote: 'This is one of the first 10,000 biographies hosted with Biography Library',
      publishedOn: 'Published',
      reportButton: 'Report',
      reportModalTitle: 'Report this biography',
      reportModalSubtitle: 'Help us keep the library safe and accurate.',
      reportTypeLabel: 'Reason for report',
      reportTypePlaceholder: 'Select a reason...',
      reportDescriptionLabel: 'Additional details (optional)',
      reportDescriptionPlaceholder: 'Provide any additional context...',
      reportSubmit: 'Submit report',
      reportSubmitting: 'Submitting...',
      reportSuccess: 'Report received. Our team will review it.',
      reportError: 'Something went wrong. Please try again.',
      reportTypeLevel1: 'Harmful or illegal content',
      reportTypeLevel2: 'Hate speech or harassment',
      reportTypeLivingPerson: 'This person is alive',
      reportTypeRightToOblivion: 'Remove my personal data',
      reportTypeImpersonation: 'False identity',
      reportTypeCopyright: 'Copyright violation',
      reportTypeOther: 'Other',
      reportTypeIllegalContent: 'Illegal content',
      reportTypeSensitivePersonalData: 'Sensitive personal data',
      reportTypeDefamation: 'Defamation',
      reportRateLimited: 'Too many reports. Please wait an hour and try again.',
      writtenIn: 'Written in {language}',
      contentRightsNoticeAriaLabel: 'Copyright and AI use notice',
      contentRightsNoticeParagraph1:
        'The text of this biography is the exclusive property of the author, who retains every right to take action against any unauthorized use, including use for training artificial intelligence systems.',
      contentRightsNoticeParagraph2:
        'Biography Library prohibits the use of content hosted on its servers for text mining, AI training, or machine learning, pursuant to the Swiss Copyright Act (CopA) and the author\'s exclusive right of use under Swiss law.',
      pdfOriginalLanguage: 'PDF, TXT and DOCX available only in the original language ({language})',
      downloadsUnavailable:
        'Word and plain-text downloads are not available for this biography. You can still use the PDF button above.',
      languageNameEn: 'English',
      languageNameIt: 'Italian',
      languageNameFr: 'French',
      languageNameDe: 'German',
      galleryPhotos: 'Photos',
      galleryLightboxTitle: 'Photo gallery',
      galleryLightboxPrevious: 'Previous photo',
      galleryLightboxNext: 'Next photo',
      galleryPhotoCounter: 'Photo {current} of {total}',
      galleryOpenPhoto: 'View photo: {caption}',
      readIn: 'Read in',
      originalEdition: 'original',
    },
    footer: {
      supportUs: 'Support us',
      hostedInSwitzerland: 'Biography Library - Hosted in Switzerland',
      termsOfService: 'T&C',
      privacyPolicy: 'Privacy',
      cookiePolicy: 'Cookies',
      credits: 'Credits',
      umIdentifier: 'UM identifier',
    },
    helpDialog: {
      title: 'Help',
      description: 'Ask Echo, or download the platform manual to read offline or load into any AI assistant.',
      askEcho: 'Ask Echo',
      requestAccess: 'Request access',
      downloadManual: 'Download the manual',
      downloadHint: 'Markdown file. You can open it on your computer or load it into any AI assistant.',
      downloadEn: 'Download English manual',
      englishFallback: 'English',
      manualVersion: 'Version {version} — {date}',
      openAria: 'Open Help',
    },
    trustedDevices: {
      title: 'Connected devices',
      stay: 'Stay signed in on this device',
      stayDescription: 'No password for 12 months, renewed each time you use it. Only on a personal device.',
      iphoneHint: 'On iPhone and iPad, first add the app to the Home Screen, then sign in from there.',
      unknown: 'Device',
      lastUsed: 'Last used: {date}',
      disconnect: 'Disconnect',
      disconnected: 'Device disconnected. It may stay open for up to one hour.',
      signOutEverywhere: 'Sign out on all devices',
      signOutEverywhereDescription: 'Useful if you have lost a phone. You will need the password to come back.',
      failed: 'That did not work. Check the connection and try again.',
      staffNotAllowed: 'Not available for staff accounts.',
    },
    audioImport: {
      button: 'Choose an audio recording',
      tellButton: 'Use a recording I already have',
      hint: 'Voice messages and recordings from your phone, up to 2 hours. They become text you can read before keeping it.',
      privacy: 'The recording is converted on our server and turned into text by Infomaniak, in Switzerland. We do not keep the audio.',
      title: 'I’m turning your recording into text',
      keepOpen: 'A long recording takes a few minutes. Keep this page open.',
      sending: 'Sending the recording: {percent}%',
      preparing: 'Preparing the recording…',
      writing: 'Writing down the words…',
      writingPart: 'Writing down the words: part {n} of {total}',
      oneAtATime: 'Choose one recording at a time.',
      errors: {
        not_audio: 'I cannot open this file. Choose an audio recording, for example M4A, MP3 or WAV.',
        too_long: 'This recording is longer than 2 hours. Divide it and import one piece at a time.',
        too_big: 'This file is too large: the limit is 300 MB.',
        busy: 'Too many recordings are being prepared right now. Try again in a few minutes.',
        network: 'The connection was lost before the recording arrived. Check it and choose the file again.',
        unauthorized: 'Your session has expired. Sign in again and choose the file again.',
        ai_off: 'To turn a recording into text, switch on the AI features in Settings.',
        failed: 'The recording could not be prepared. Please choose it again.',
      },
    },
    tell: {
      modeSimple: 'Tell',
      modeSimpleDetail: 'Simplified mode',
      modeExpert: 'Write and tell',
      modeExpertDetail: 'Expert mode',
      modeTitle: 'Mode',
      switchToExpert: 'Switch to “Write and tell”',
      backHome: 'Back to Home',
      back: 'Back',
      locked: 'This story cannot be changed right now. Someone who helps you can check it in “Write and tell”.',
      aiOff: 'To use your voice, turn on the AI features in Settings.',
      loadFailed: 'I cannot open your stories. The connection may be missing.',
      saveFailed: 'It was not saved. Check the connection and try again: your words are still here.',
      firstTitle: 'Shall we start with your childhood?',
      firstDetail: 'I ask one question at a time. You answer aloud, and I write your words down.',
      memorialFirstTitle: 'Shall we start with their childhood?',
      memorialFirstDetail: 'I ask one question at a time. Tell me aloud what you know or remember, and I write down your words. If you do not know something, choose another question.',
      resumeTitle: 'Last time you were telling me about: {theme}',
      resumeDetail: 'Shall we carry on from there?',
      allDone: 'You have answered everything.',
      allDoneDetail: 'Thank you. You can read your stories again whenever you like.',
      begin: 'Let’s begin',
      continue: 'Let’s carry on',
      chooseTopic: 'Choose a topic',
      changeTopic: 'Change topic',
      readStories: 'Read your biography',
      listen: 'Listen to the question',
      tell: 'Tell',
      anotherQuestion: 'Another question',
      listening: 'I’m listening',
      paused: 'Paused',
      takeYourTime: 'Take your time. Your voice is saved on this device.',
      almostOver: 'We are nearly at the hour. You can finish and carry on with a new story.',
      finished: 'I’ve finished',
      pause: 'Pause',
      resume: 'Carry on',
      writing: 'I’m writing down your words',
      writingDetail: 'It takes a moment. Your story is safe.',
      yourWords: 'Here are your words',
      keep: 'That’s fine',
      addMore: 'Add more',
      tellAgain: 'Tell it again',
      redoTitle: 'Do you want to delete this and start again?',
      redoDetail: 'The words you see now will be lost.',
      redoNo: 'No, keep them',
      redoYes: 'Yes, start again',
      thanks: 'Thank you.',
      savedDetail: 'Your story is now in your biography.',
      enoughToday: 'That’s enough for today',
      themeDone: 'You have answered everything here.',
      themeDoneDetail: 'The questions on “{theme}” are finished. Shall we choose another topic?',
      topicsTitle: 'What shall we talk about?',
      progress: '{done} of {total}',
      otherChapter: 'More stories',
      openingText: 'Opening',
      readTitle: 'What would you like to read?',
      wholeBook: 'The whole biography',
      nextChapter: 'Next chapter',
      readAloud: 'Read it to me',
      stopReading: 'Stop',
      change: 'Change this',
      changeTitle: 'What would you like to do?',
      fixError: 'Correct a mistake',
      fixAsk: 'Tell me what to change, even several things at once. For example: “It was Locarno, not Lugano”. Or say the sentence as it should be.',
      fixMore: 'Correct something else',
      fixRemoved: 'This part will be removed.',
      readFailed: 'I cannot read aloud right now. Check the connection and try again.',
      addToAsk: 'Add whatever you like.',
      retellAsk: 'Tell it again, in your own way.',
      fixWorking: 'I’m preparing the correction',
      fixTitle: 'Shall I change it like this?',
      fixBefore: 'Before',
      fixAfter: 'After',
      fixAgain: 'Say it again',
      fixLeave: 'Leave it as it was',
      fixNone: 'I did not understand what to correct.',
      fixFailed: 'The correction did not work. Please try again.',
      fixLimit: 'Corrections for this period are used up. Please try again tomorrow.',
      fixTooLong: 'This text is too long to correct by voice. Someone who helps you can do it in “Write and tell”.',
      textChanged: 'This text has changed in the meantime. Go back and open the chapter again.',
      textChangedDraft: 'The text has changed in the meantime. If you choose “That’s fine”, your words are added as a new story.',
      remove: 'Delete this story',
      removeConfirm: 'Delete this story from the biography?',
      removeNo: 'No, keep it',
      removeYes: 'Yes, delete',
      textSize: 'Letter size',
      sizeLarge: 'Large',
      sizeLarger: 'Larger',
      sizeLargest: 'Largest',
      contrast: 'Stronger contrast',
      done: 'Done',
    },
    acceptance: {
      title: 'We have updated the privacy notice and the Terms',
      intro: 'To continue, please read what changes and accept it.',
      points: [
        'A biography that has never been published should be finished within 6 months. For the biographies you already have, the 6 months start today.',
        'When the time is up, you choose: publish it for everyone, share it with people who have the link, or take 6 more months, once. If you do not choose, it is paused: you can still read and download it. We never share or delete it for you.',
        'If you sign a written consent in Settings, we can keep a few short clips of your voice. Without your signature we keep nothing.',
        'We explain more clearly how we keep backup copies, and which data we receive from people who support the association.',
      ],
      readPrivacy: 'Read the privacy notice',
      readTerms: 'Read the Terms of Service',
      accept: 'I accept',
      failed: 'It was not possible to save your choice. Please try again.',
      refuse: 'If you do not accept, you can still read and download your biography, or delete your account in Settings.',
      settings: 'Open Settings',
    },
    completion: {
      reminder: 'You have until {date} to finish your biography.',
      title: 'You have until {date} to finish your biography',
      body: 'What would you like to do with it? We hope you will publish it: every life deserves to be remembered. The choice is yours.',
      pausedTitle: 'Your biography is paused',
      pausedBody: 'The 6 months are over. Nothing has been lost or shared: you can still read and download it. To continue, choose what to do. We hope you will publish it: every life deserves to be remembered.',
      publish: 'Publish it for everyone',
      link: 'Share it only with people who have the link',
      extend: 'Take 6 more months',
      help: 'Has illness or bereavement stopped you? Write to support@biographylibrary.org: we will find the time you need.',
      extended: 'Done. You now have until {date}.',
      failed: 'It was not possible to save your choice. Please try again.',
      linkReady: 'Done. Only people who have this link can read your biography:',
      copy: 'Copy the link',
      copied: 'Link copied',
      pausedNotice: 'This biography is paused because the 6 months are over. Choose on the Home page how to continue.',
    },
    supportBanner: {
      label: 'Support Biography Library',
      text: 'Thank you for keeping your memories here. Writing is free and always will be: if you can, help us save other people’s stories too.',
      button: 'Donate or become a member',
      close: 'Close the invitation',
    },
    voiceClips: {
      title: 'Your voice',
      intro: 'If you wish, we can keep a few short clips of your voice together with your story. It is optional.',
      consentText: 'I authorise Biography Library to keep up to 5 short clips of my voice, about 3 minutes in all, taken from the recordings I make in the app from now on. The clips are only kept: they are not published or used for anything else. I can listen to them, delete them and withdraw this consent whenever I like.',
      sign: 'Signature: first and last name of the person speaking',
      grant: 'Sign and authorise',
      granted: 'Consent signed by {name} on {date}.',
      empty: 'There are no clips yet. They will be taken from your next recordings.',
      clip: 'Clip {n}',
      remove: 'Delete',
      revoke: 'Withdraw consent and delete all clips',
      revokeHint: 'Clips are deleted straight away and cannot be recovered.',
      failed: 'Something did not work. Please try again.',
    },
    whatsNew: {
      title: 'What’s new',
      older: 'See earlier news',
      close: 'Got it',
    },
    appVersion: {
      title: 'App version',
      ready: 'A new version is ready.',
      update: 'Update',
      later: 'Later',
      latest: 'You have the latest version.',
      checking: 'Checking…',
      unknown: 'Cannot check now: you may be offline.',
    },
    supportPage: {
      title: 'Support Biography Library',
      lead: 'Biography Library is a Swiss non-profit association. We want to save the memories of as many people as possible.',
      inPreparation: 'This page is being prepared. Online donations and membership are not open yet.',
      donateTitle: 'Make a donation',
      donateBody: 'Donations help pay for the running of the platform and for keeping the biographies.',
      memberTitle: 'Become a member',
      memberBody: 'Members support the association and its mission over time.',
      contact: 'Would you like to help already? Write to us:',
    },
    supportUs: {
      meta: {
        title: 'Support Biography Library',
        description: 'Become a member from CHF 49 a year or make a donation. You help keep an archive of life stories free for everyone.',
      },
      hero: {
        title: 'Help us keep one more story',
        body: 'Telling your life story on Biography Library is free, and it will stay free. There is no advertising and we do not sell data. That is why we need people who believe that every life deserves to be remembered.',
        cost: 'Today, before we open to the public, keeping the platform running costs about CHF 100 a month. That cost will grow with the stories it holds.',
      },
      member: {
        title: 'Become part of Biography Library',
        intro: 'Membership lasts twelve months and does not renew automatically. We will write to you before it ends.',
        benefits: 'You receive a membership certificate, project news and the annual report. You can attend the general assembly and speak, without voting rights.',
      },
      standard: {
        title: 'Standard membership',
        price: 'CHF 49 a year',
        body: 'At today\'s costs, it keeps the platform running for about half a month.',
        button: 'Join with TWINT',
      },
      founding: {
        title: 'First supporters',
        price: 'CHF 100, until 31 December 2027',
        body: 'For those who are here from the start. At today\'s costs, it keeps the platform running for about a month. If you wish, your name joins the public list of first supporters. From the second year, membership is CHF 49.',
        button: 'Join with TWINT',
      },
      company: {
        title: 'Companies',
        price: 'CHF 500 a year',
        body: 'Your company\'s name appears among our supporters, never on the biographies. Supporters have no access to data and no influence on content.',
        button: 'Write to us',
        subject: 'Our company would like to support Biography Library',
      },
      donation: {
        title: 'Or make a donation',
        body: 'As much as you like, whenever you like. We suggest CHF 20, 50 or 100, but every amount helps. A donation does not make you a member and carries no commitment.',
        button: 'Donate with TWINT',
      },
      bank: {
        title: 'Prefer a bank transfer?',
        body: 'In the payment reference, write “Membership” or “Donation” and your name. If you are joining, please also send us your name, address and email so we can confirm your membership.',
        recipient: 'Recipient',
        iban: 'IBAN',
        bic: 'BIC, for transfers from abroad',
        copy: 'Copy IBAN',
        copied: 'IBAN copied',
        email: 'Send your membership details',
        subject: 'Biography Library membership',
      },
      faq: {
        title: 'Frequently asked questions',
        items: [
          {
            q: 'Do I have to pay to write my story?',
            a: 'No. People who tell their story do not pay, and no one will ask you for money while you write.',
          },
          {
            q: 'How do you use the money?',
            a: 'For the platform, security, the preservation of biographies and help for the people who tell them. We will publish our accounts and an activity report every year.',
          },
          {
            q: 'Is my payment tax-deductible?',
            a: 'Not yet. We will apply to the Canton of Ticino for tax-exempt status as a public-benefit organisation. When this changes, we will say so here.',
          },
          {
            q: 'When do I become a member?',
            a: 'When the committee confirms your membership. We will write to you. If we are unable to accept it, we will refund your fee.',
          },
        ],
      },
      other: {
        title: 'You can also help without money',
        body: 'We are looking for people to support those telling their stories, to proofread in their own language, or to put us in touch with libraries, municipalities and care homes.',
        button: 'Become a volunteer',
      },
    },
    creditsPage: {
      orgHeading: 'Association',
      nameLabel: 'Name',
      legalName: 'Biography Library Association',
      legalFormLabel: 'Legal form',
      legalForm:
        'Swiss non-profit association, established under Articles 60 et seq. of the Swiss Civil Code.',
      seatLabel: 'Registered office',
      seat: 'Lugano, Ticino, Switzerland',
      emailLabel: 'Email',
      websiteLabel: 'Website',
      codeLabel: 'Source code',
      licenseLabel: 'Software licence',
      lawLabel: 'Governing law',
      law: 'Swiss law (Civil Code, Code of Obligations, nFADP, Criminal Code).',
      courtsLabel: 'Jurisdiction',
      courts: 'Courts of Lugano, Ticino, Switzerland.',
      presidentLabel: 'President',
      president: 'Claudio Brignole',
      uidLabel: 'UID number',
      uid: 'CHE-416.014.530',
      registerLabel: 'Commercial register',
      register: 'Canton Ticino',
      zefixLabel: 'Zefix record',
      umHeading: 'Universal Memory year',
    },
    umId: {
      label: 'Permanent identifier',
      yearWord: 'Year',
      exists: 'This identifier exists.',
      issuedOn: 'Issued on {date}.',
      contentUnavailable: 'The content is not available.',
      notFound: 'This identifier has never been issued.',
      invalid: 'This string is not a valid UM identifier.',
      unsupportedScript:
        'PDF export is not available for this writing system yet. Use the plain-text export instead.',
      creditsTitle: 'Universal Memory year',
      creditsLead:
        'Biography Library counts archive years from 2026 as Year 0 of Universal Memory (UM).',
      creditsBody:
        'The UM year appears on publication dates, credits, the PDF colophon, and the site footer. It is never used for dates of a person’s life.',
      metadataCc0:
        'Factual metadata of every record (name, dates, places, coordinates, identifiers, and the structure of the form) are dedicated to the public domain under CC0, regardless of the content license the author chose.',
    },
    permanence: {
      title: 'Who this person was',
      titleSelf: 'My details',
      why: 'These details are not bureaucracy. They are what will let someone a thousand years from now understand who this person was.',
      whySelf: 'These details are not bureaucracy. They are what will let someone a thousand years from now understand who you are.',
      nameAsWritten: 'Name as written',
      nameAsWrittenSelf: 'My name as written',
      nameHint: 'Write the name the way the person wrote it or was known. Do not reorder it.',
      nameHintSelf: 'Write your name the way you write it. Do not reorder it.',
      nameRequired: 'A name is required.',
      romanized: 'Romanized name (optional)',
      romanizationSystem: 'Romanization system',
      romanizationSystemHint: 'e.g. Pinyin, Hepburn',
      birth: 'Birth',
      death: 'Death',
      datePrecision: 'How precise is the date?',
      dateUnknown: 'I do not know',
      dateExactDay: 'Exact day',
      dateMonthYear: 'Month and year (day unknown)',
      dateYearOnly: 'Year only',
      dateApprox: 'Around that year',
      dateDecade: 'That decade',
      year: 'Year',
      month: 'Month',
      day: 'Day',
      dateAsGiven: 'As you know it (optional)',
      dateAsGivenHint: 'e.g. spring 1948, circa 1893',
      place: 'Place',
      birthPlace: 'Place of birth',
      deathPlace: 'Place of death',
      placesTitle: 'Other places',
      placesHint: 'The place of birth is above. Add the other places where this person lived.',
      placesHintSelf: 'The place of birth is above. Add the other places where you have lived.',
      addPlace: 'Add a place',
      removePlace: 'Remove this place',
      placePlaceholder: 'Start typing a place name',
      placeHint: 'Pick a locality from the list. We never ask for an address or coordinates.',
      clear: 'Clear',
      howDoYouKnow: 'How do you know?',
      assertedSelf: 'The person themselves',
      assertedFamily: 'A family member',
      assertedDocument: 'A document',
      assertedInstitution: 'An institution',
      assertedUnknown: 'I am not sure',
      sourceNote: 'A short note (optional)',
      sourceNoteHint: 'e.g. birth certificate kept by the family',
      confidence: 'How sure are you?',
      confidenceCertain: 'Certain',
      confidenceProbable: 'Probable',
      confidenceUncertain: 'Uncertain',
      confidenceUnknown: 'Unknown',
      save: 'Save these details',
      saved: 'Details saved',
      loading: 'Loading…',
      relationsTitle: 'People connected to this life',
      relationsTitleSelf: 'People connected to me',
      relationsHint:
        'Write the relationship in your own words. The short type is only a hint for the archive.',
      addRelation: 'Add a person',
      removeRelation: 'Remove',
      relationKind: 'Type (hint)',
      relationLabel: 'How you call this relationship',
      relationLabelHint: 'e.g. maternal uncle, eldest sister',
      relatedName: 'Their name as written',
      relatedUmId: 'Their UM identifier (optional)',
      relationParent: 'Parent',
      relationChild: 'Child',
      relationSibling: 'Sibling',
      relationSpouse: 'Spouse',
      relationOther: 'Other',
    },
    rightsChoice: {
      title: 'Who can use your story',
      intro: 'Your story stays yours. Always. Here you choose one thing only: what other people can do with it.',
      scopeNote:
        'This matters only if your story is public. If you kept it private, or only for your family, nobody else sees it.',
      optionByNcSaTitle: 'Choice 1. Nobody makes money (recommended)',
      optionByNcSaBody:
        'Other people can read it. They can copy it and let others read it. They must always say it is yours. Nobody can use it to make money.',
      optionBySaTitle: 'Choice 2. Open to everyone',
      optionBySaBody:
        'Other people can read it. They can copy it and let others read it. They must always say it is yours. People who make money can use it too. A newspaper, or a book. This way your story can also reach Wikipedia and the great libraries.',
      ifUnsure: 'If you do not know what to choose, choose the first one. It protects you more.',
      changeMind:
        'Can you change your mind? Yes, but in one direction only. You can move from the first to the second whenever you want. You cannot go back from the second, because anyone who already copied it can keep it.',
      nameStays: 'Either way, your name stays on your story. Always.',
      legalDetails: 'Want the legal details?',
      confirm: 'Confirm and make public',
      cancel: 'Cancel',
      currentLicense: 'License for this public story',
      upgradeButton: 'Open to everyone instead',
      upgradeTitle: 'Open your story to everyone?',
      upgradeBody:
        'You can move from the first to the second whenever you want. You cannot go back from the second, because anyone who already copied it can keep it.',
      upgradeConfirm: 'Yes, open to everyone',
    },
    welcome: {
      title: 'Welcome to Biography Library',
      subtitle: 'Please select your preferred language',
      selectLanguage: 'Select Language',
      continue: 'Continue',
    },
    toast: {
      biographySaved: 'Biography saved successfully',
      biographyCreated: 'Biography created successfully',
      biographyDeleted: 'Biography deleted successfully',
      pdfExported: 'PDF exported successfully',
      linkCopied: 'Link copied to clipboard',
      error: 'An error occurred',
      tooManyRequests: 'Too many attempts. Please wait a minute and try again.',
      requestFailed: 'Something went wrong. Please try again.',
    },
    coach: {
      greeting: 'Welcome back',
      goodMorning: 'Good morning',
      goodAfternoon: 'Good afternoon',
      goodEvening: 'Good evening',
      wordsWritten: 'words written',
      inSections: 'in {count} sections',
      progressComplete: 'progress complete',
      lastActivity: 'Last activity',
      daysAgo: '{count} days ago',
      today: 'today',
      yesterday: 'yesterday',
      readyWhenYouAre: 'I\'m here when you\'re ready to continue',
      almostDone: 'You\'re almost done with {section}! Want to finish it?',
      wantToFinish: 'Want to finish it?',
      readyToStart: 'Ready to start? I\'ll guide you through your first story.',
      guideFirstStory: 'I\'ll guide you through your first story.',
      conversationPending: 'You have a session in progress. Continue?',
      continueConversation: 'Continue',
      continueWriting: 'Continue where you left off',
      startNewSection: 'Start new section',
      quickSession: 'Quick session (5 min)',
      firstHundredWords: 'First 100 words',
      firstSectionComplete: 'First section complete',
      biographyComplete: 'Biography complete',
      dailyPrompt: 'Daily prompt',
      of: 'of',
      sections: 'sections',
      pendingReminders: 'Pending Reminders',
      viewAllReminders: 'View All Reminders',
    },
    accessibility: {
      uiFontSize: 'UI Font Size',
      editorFontSize: 'Editor Font Size',
      small: 'S',
      normal: 'M',
      large: 'L',
      extraLarge: 'XL',
    },
    biographyType: {
      title: 'Create a New Biography',
      subtitle: 'Choose what type of biography you want to create',
      autobiography: 'My Autobiography',
      autobiographyDescription: 'Write your own life story. Share your memories, experiences, and legacy.',
      autobiographyButton: 'Start My Story',
      mostPopular: 'Most popular',
      deceased: 'Biography of a Deceased Person',
      deceasedDescription: 'Honor the memory of a loved one who has passed away.',
      deceasedButton: 'Create Memorial',
      warningTitle: 'Important: You CANNOT create biographies of:',
      warningLine1: 'Living persons (other than yourself)',
      warningLine2: 'Minors (under 18 years old)',
      warningLine3: 'Anyone you cannot prove is deceased',
      warningLine4: 'Violations will result in account termination.',
    },
    declaration: {
      stepIndicator: 'Step 1 of 3: Declaration and Consent',
      title: 'Create Your Autobiography',
      subtitle: 'Before you begin, please confirm the following:',
      checkbox1: 'I confirm that I am writing my own autobiography and that the information I provide about my identity (name, surname, date of birth) is truthful.',
      checkbox1Helper: 'You are legally responsible for the accuracy of this information.',
      checkbox2: 'I confirm that I am at least 18 years old.',
      checkbox3: 'I have read and accept the {terms} and {privacy}.',
      checkbox3TermsLink: 'Terms of Service',
      checkbox3PrivacyLink: 'Privacy Policy',
      checkbox4: 'I understand that I am solely responsible for the content I publish and must respect the rights of living persons I may mention.',
      checkbox4Helper: 'You cannot include sensitive data about living persons without their consent.',
      infoTitle: 'Important Information',
      canWriteTitle: 'What you can write about:',
      canWriteLine1: 'Your life experiences and memories',
      canWriteLine2: 'General mentions of family members (names and relationships only)',
      canWriteLine3: 'Historical events you witnessed',
      cannotWriteTitle: 'What you CANNOT write without consent:',
      cannotWriteLine1: 'Sensitive health data about living persons',
      cannotWriteLine2: 'Sexual orientation of others',
      cannotWriteLine3: 'Legal/criminal proceedings involving others',
      cannotWriteLine4: 'Private financial information of others',
      acceptButton: 'Accept and Continue',
    },
    deceasedDeclaration: {
      stepIndicator: 'Step 1 of 3: Declaration and Consent',
      title: 'Create a Biography of a Deceased Person',
      subtitle: 'Before you begin, please confirm the following:',
      reviewPeriodTitle: 'Publication and reporting',
      reviewPeriodText:
        'Once published, your memorial biography is visible according to the visibility you choose (private, link-only, or public). Anyone who reads it may file a report; our moderation team reviews reports and may take action if needed.',
      checkbox1: 'I declare under my civil and criminal responsibility that the person I am writing about is deceased.',
      checkbox1Helper: 'False declarations can be prosecuted under Swiss Criminal Code Art. 179decies (identity fraud).',
      checkbox2: 'I confirm that the information I will publish is truthful or clearly indicated as my personal interpretation.',
      checkbox2Helper: 'False or defamatory statements can result in legal action by the deceased\'s family.',
      checkbox3: 'I understand that I must respect the rights of living persons I may mention and cannot include sensitive data about them without consent.',
      checkbox3Helper: 'This includes health data, sexual orientation, legal proceedings, and private financial information.',
      checkbox4: 'I understand that Biography Library may request proof of death (death certificate or equivalent documentation) if this biography is reported.',
      checkbox4Helper: 'Failure to provide proof will result in biography removal and potential account termination.',
      checkbox5: 'I have read and accept the {terms} and {privacy}.',
      checkbox5TermsLink: 'Terms of Service',
      checkbox5PrivacyLink: 'Privacy Policy',
      perspectivesTitle: 'Multiple Perspectives',
      perspectivesText: 'Other family members or acquaintances may create additional biographies of the same person. Each biography reflects the author\'s perspective and contributes to a more complete picture. If you find another biography of this person, you can:',
      perspectivesBullet1: 'Link your biography to theirs',
      perspectivesBullet2: 'Add comments or memories',
      perspectivesBullet3: 'Contact the other author for collaboration',
      legalWarningTitle: 'Legal Warning: Defamation',
      legalWarningText: 'Even though the deceased has no data protection rights, making false or defamatory statements can result in:',
      legalWarningBullet1: 'Civil lawsuits by the family for damages to their honor',
      legalWarningBullet2: 'Criminal prosecution under Swiss law (Art. 173-177 CP)',
      legalWarningBullet3: 'Immediate removal of the biography and account termination',
      acceptButton: 'Accept and Continue',
    },
    importDialog: {
      title: 'Import text into section "{sectionName}"',
      titleFreeflow: 'Import text or audio',
      titleWithSection: 'Import text into {sectionName}',
      titleNoSection: 'Import text into section',
      description: 'Upload a file or paste text to import',
      dragFile: 'Drag a file here or click to select',
      dragFileHint: 'Supported format: .txt (max 5MB)',
      formats: 'Formats: .txt, .docx, .rtf (max 5MB) and a PDF with selectable text (max 30MB)',
      selectFile: 'Select File',
      or: 'or',
      pasteLabel: 'Paste text directly',
      pastePlaceholder: 'Paste text to import here...',
      analyzeText: 'Analyze Text',
      preview: 'Preview:',
      sectionsFound: 'Found {count} sections in the file. Do you want to import them automatically?',
      autoImport: 'Found {count} sections',
      singleSectionNotice: 'This text will be imported only into {sectionName}. To import multiple sections, use markers in the file (## Section Title).',
      useMarkers: 'To import multiple sections, use markers in the file (## Section Title).',
      replaceExisting: 'Replace existing content',
      aiDetectPrompt: 'Let AI analyze the text and automatically suggest appropriate sections',
      detectSections: 'Detect Sections',
      back: 'Back',
      import: 'Import',
      fileReadError: 'Error reading file',
      pasteTextFirst: 'Paste some text before continuing',
      textAnalysisError: 'Error analyzing text',
      aiAuthRequired: 'You must be authenticated to use AI',
      aiNoSections: 'AI could not detect sections in the text',
      aiDetectionError: 'Error during automatic section detection',
      multiImportUnavailable: 'Multiple section import not available',
      loading: 'Loading...',
      fileTooLarge: 'File too large. Maximum size: 5MB',
      pdfTooLarge: 'The PDF is too large. Maximum size: 30MB',
      pdfPhoto: 'This PDF is a photograph of the pages: the text cannot be selected. Use the Word file, or a PDF whose text can be copied. Handwriting and scans are not read.',
      pdfOneAtATime: 'Import one PDF at a time.',
      keepCoverQuestion: 'Do you want to keep the original cover?',
      keepCoverYes: 'Yes, keep it',
      keepCoverNo: 'No, text only',
      pdfInsidePhoto: 'The inside pages have no selectable text. If you keep the cover, the story does not go onto the page.',
      docUnsupported: 'Unsupported .doc format. Convert to .docx or .txt',
      formatUnsupported: 'Unsupported format. Use .txt, .docx or .rtf',
      tooManyFiles: 'Too many files. Maximum 10 per import',
      filesQueued: '{count} file(s) ready to import',
      tablesFlattenedNotice:
        'Le tabelle non sono supportate e sono state trasformate in testo.',
      imagesIgnoredNotice:
        'Le immagini nel testo sono state ignorate: le foto si caricano dal sistema delle foto.',
    },
    importMapping: {
      title: 'Map chapters to sections',
      description: 'Review how imported chapters will be placed in your biography sections. Adjust assignments or use AI suggestions.',
      suggestAi: 'Suggest with AI',
      aiError: 'AI suggestion failed. Choose a section manually.',
      sourceAi: 'AI suggested',
      sourceTitle: 'Title match',
      sourceManual: 'Manual',
      confidenceHigh: 'High confidence',
      confidenceMedium: 'Medium confidence',
      confidenceLow: 'Low confidence',
      skipBlock: 'Skip',
      confirmImport: 'Confirm import',
      reviewRequired: 'Some blocks have low confidence. Review assignments or use AI before importing.',
      untitledBlock: 'Untitled block',
    },
    notesAndTodos: {
      title: 'Notes & Reminders',
      recordAudio: 'Record audio',
      importText: 'Import text or audio',
      exportText: 'Export PDF or text',
      notesTab: 'Notes',
      todosTab: 'To Do',
      addNotePlaceholder: 'Add a note for this section... (max 500 characters)',
      addNote: 'Add Note',
      noNotes: 'No notes for this section',
      editNote: 'Edit',
      deleteNote: 'Delete',
      cancel: 'Cancel',
      save: 'Save',
      createdAt: 'at',
      addTodoDescription: 'Reminder description...',
      priorityLow: 'Low Priority',
      priorityMedium: 'Medium Priority',
      priorityHigh: 'High Priority',
      dueDate: 'Due Date',
      clearDueDate: 'Clear due date',
      removeDueDate: 'Remove date',
      addTodo: 'Add',
      filterAll: 'All',
      filterPending: 'To Do',
      filterCompleted: 'Completed',
      noTodos: 'No reminders',
      noCompletedTodos: 'No completed reminders',
      loadingNotes: 'Loading notes...',
      noNotesYet: 'No notes yet',
      noPendingItems: 'No pending items',
      editTodo: 'Edit',
      deleteTodo: 'Delete',
      confirmDelete: 'Confirm delete',
      confirmDeleteNote: 'Delete this note? This action cannot be undone.',
      confirmDeleteTodo: 'Delete this reminder? This action cannot be undone.',
      sortBy: 'Sort by',
      sortByDate: 'Date added',
      sortByPriority: 'Priority',
      sortByDueDate: 'Due date',
      globalTitle: 'Notes & To-Do',
      notesAndTodosMenuItem: 'Notes & To-Do',
    },
    aiReview: {
      title: 'AI Section Review',
      original: 'Original:',
      suggestion: 'Suggestion:',
      selected: 'Selected',
      select: 'Select',
      ignore: 'Ignore',
      narrativeLabel: 'Narrative',
      narrativeDesc: 'Storytelling style with vivid descriptions',
      formalLabel: 'Formal',
      formalDesc: 'Polished and professional tone',
      intimateLabel: 'Intimate',
      intimateDesc: 'Warm and personal, like a letter',
      generating: 'Generating...',
      generate: 'Generate',
      applying: 'Applying...',
      wordCount: 'Word Count',
      characterCount: 'Character Count',
      sentences: 'Sentences',
      paragraphs: 'Paragraphs',
      close: 'Close',
    },
    deleteDialog: {
      deleteBiographyLink: 'Delete biography',
      deleteAccountLink: 'Delete my account',
      bioModal1Title: 'Delete Biography?',
      bioModal1Message: 'Are you sure you want to delete this biography? This action cannot be undone.',
      bioModal2Title: 'Final Confirmation',
      bioModal2Message: 'This is your last chance. Once deleted, this biography and all its content will be permanently removed from our servers. We cannot recover it.',
      checkboxIrreversible: 'I understand this action is irreversible',
      bioConfirmWord: 'DELETE',
      bioInputPlaceholder: 'Type DELETE to confirm',
      accountModal1Title: 'Delete Your Account?',
      accountModal1Message: 'Deleting your account will permanently remove all your biographies, data, and profile. This action cannot be undone.',
      bioCount: 'You have {count} biography/biographies that will be deleted',
      accountModal2Title: 'Permanent Account Deletion',
      accountModal2Message: 'This is irreversible. Once you delete your account:\n• All your biographies will be permanently deleted\n• Your profile and data will be removed\n• You cannot recover any information\n• This action complies with Swiss data protection laws (FADP/GDPR right to erasure)',
      checkboxAllData: 'I understand all my data will be permanently deleted',
      accountConfirmWord: 'DELETE MY ACCOUNT',
      accountInputPlaceholder: 'Type DELETE MY ACCOUNT to confirm',
      buttonCancel: 'Cancel',
      buttonContinue: 'Continue',
      buttonDeleteBio: 'Permanently Delete',
      buttonDeleteAccount: 'Delete Account Permanently',
      successToastBio: 'Your biography has been deleted.',
      errorDeleteBio: 'Failed to delete the biography. Please try again.',
      successMessageAccount: 'Your account has been deleted',
    },
    aiUsage: {
      dailyLimit: '40 actions/day',
      weeklyLimit: '150 actions/week',
      dailyLimitReached: 'Daily AI limit reached',
      weeklyLimitReached: 'Weekly AI limit reached',
      dailyLimitDetail: "You've used all 40 AI actions for today. Your limit resets at midnight UTC.",
      weeklyLimitDetail: "You've used all 150 AI actions for this week. Your limit resets on Monday.",
      resetsAt: 'Resets at',
      today: 'Today',
      thisWeek: 'This week',
      usageIndicatorTitle: 'AI usage',
      unlimited: 'Unlimited',
    },
    photos: {
      panelTitle: 'Photos',
      counter: '{count}/{max} photos',
      uploadButton: 'Upload photo',
      captionPlaceholder: 'Add a caption...',
      layoutLabel: 'Layout',
      layoutFullPage: 'Full page',
      layoutCover: 'Cover',
      layoutTwoVertical: 'Two photos — stacked',
      layoutTwoHorizontal: 'Two photos — stacked (pair)',
      layoutThreeMixed: 'Three photos — wide top, two below',
      coverCompositeTitle: 'Cover photo (title card)',
      customA5CoverLabel: 'Custom B5 cover (176×250 mm)',
      customA5CoverHint:
        'Upload a pre-designed image in B5 format (176×250 mm, 300 dpi recommended). If the proportions are different, the image is shown whole on a beige background.',
      galleryPhotosHeading: 'Photo gallery',
      deleteButton: 'Delete photo',
      deleteConfirmTitle: 'Delete photo',
      deleteConfirmMessage: 'Are you sure you want to delete this photo? This action cannot be undone.',
      uploadProgress: 'Uploading...',
      fileTooLarge: 'File is too large. Maximum size is 20 MB.',
      invalidFileType: 'Invalid file type. Please upload a JPG, PNG, or WEBP image.',
      uploadError: 'Failed to upload photo. Please try again.',
      heicUnsupported: 'HEIC photos are not supported. Save the photo as JPEG and try again.',
      fileCorrupt: 'The file is damaged or is not a readable image. Try another photo.',
      tooManyPixels: 'The image is too large (too many pixels). Reduce its resolution and try again.',
      photosLocked: 'The biography can no longer be edited in its current state, so photos cannot be added.',
      limitReached: 'You have reached the maximum of {max} photos per biography.',
      deleteError: 'Failed to delete photo. Please try again.',
      viewGrid: 'Thumbnail view',
      viewDetail: 'Detailed view',
      gridEditHint: 'Drag to reorder. Click a photo to edit caption and layout.',
      editionCaptionsTitle: 'Photo captions',
      editionCaptionsProgress: 'Translated {n} of {m} captions from the original',
      editionCaptionsRule:
        'A photo without a translated caption is shown without any caption: the original caption is never used in its place.',
      editionCaptionsOriginalPrefix: 'Original:',
      editionCaptionsOriginalEmpty: 'The original has no caption',
      editionCaptionsPlaceholder: 'Caption in {language}',
      editionCaptionsSaved: 'Saved',
      editionCaptionsSaveFailed: 'Not saved, try again',
      editionCaptionsLocked: 'The translation can no longer be edited in this state',
      editionCaptionsEmpty: 'The original has no gallery photos yet.',
      editionCaptionsLoading: 'Loading photos…',
      editionCaptionsLanguageFallback: 'this language',
      editionCaptionsReadOnly: 'Captions cannot be edited in the current state of this translation.',
      editionCaptionsCoverTitle: 'Cover',
      editionCaptionsCoverNote:
        'This is the cover of the original: it stays the same in the translation and has no caption',
    },
    admin: {
      freezeBiography: 'Freeze biography',
      freezeConfirmTitle: 'Freeze this biography?',
      freezeConfirmMessage: 'This will make the biography fully read-only for the author. This action cannot be undone from the editor.',
      freezing: 'Freezing...',
      frozenBannerTitle: 'This biography has been frozen',
      frozenBannerMessage: 'This biography is read-only and cannot be edited.',
      usersSupporterAdd: 'Mark as supporter',
      usersSupporterRemove: 'Remove supporter mark',
      usersSupporter: 'Supporter',
      bioActionExtendDeadline: 'Give 6 more months',
      bioDueDate: 'To finish by',
      moderationTitle: 'Moderation',
      moderationSubtitle: 'User reports and flagged content — for AI author review use Review',
      emailReportOpen: 'Open a case from email',
      emailReportTitle: 'Report received by email',
      emailReportBiographyId: 'Biography id',
      emailReportName: 'Name of the person who wrote',
      emailReportEmail: 'Email of the person who wrote',
      emailReportDescription: 'What they wrote',
      emailReportSubmit: 'Open the case',
      emailReportSuccess: 'Case opened',
      emailReportError: 'Could not open the case',
      moderationUnassignedBadge: 'unassigned',
      filterStatus: 'Status',
      filterType: 'Type',
      filterSort: 'Sort',
      filterAll: 'All',
      statusUnassigned: 'Unassigned',
      statusAssigned: 'Assigned',
      statusInReview: 'In review',
      statusDecided: 'Decided',
      sortNewest: 'Newest first',
      sortOldest: 'Oldest first',
      typeLevel1: 'Level 1 – Blocked',
      typeLevel2: 'Level 2 – Review',
      typeLevel3: 'Level 3 – Warning',
      typeUserReport: 'User Report',
      typeLivingPerson: 'Living Person',
      typeRightToOblivion: 'Right to Oblivion',
      typeImpersonation: 'Impersonation',
      typeCopyright: 'Copyright',
      typeOther: 'Other',
      typeIllegalContent: 'Illegal content',
      typeSensitivePersonalData: 'Sensitive personal data',
      typeDefamation: 'Defamation',
      colDate: 'Date',
      colType: 'Type',
      colBiography: 'Biography',
      colStatus: 'Status',
      colAiSummary: 'AI Summary',
      colActions: 'Actions',
      actionOpen: 'Open',
      noReports: 'No reports found.',
      loadingReports: 'Loading reports…',
      errorLoading: 'Failed to load reports.',
      unknownBiography: 'Untitled biography',
      unknownAuthor: 'Unknown author',
      aiNoSummary: 'No summary available',
      panelBiographyInfo: 'Biography',
      panelReportInfo: 'Report Details',
      panelActions: 'Moderator Actions',
      panelInternalNotes: 'Internal Notes',
      viewBiography: 'View biography',
      biographyStatus: 'Status',
      aiViolationLevel: 'AI Violation Level',
      aiSummaryFull: 'AI Analysis Summary',
      flaggedPassages: 'Flagged Passages',
      flaggedPassageReason: 'Reason',
      flaggedPassageLevel: 'Level',
      reporterEmail: 'Reported by',
      reporterReason: 'Reason category',
      reporterDetails: 'Details',
      userReportDetails: 'Report details',
      noReportDescription: 'No additional details provided.',
      reportedAt: 'Reported on',
      noFlaggedPassages: 'No flagged passages.',
      reportLockedByOther: 'This report is being reviewed by {name}.',
      reportLockedByOtherFallback: 'another reviewer',
      moderationConflictError: 'Another reviewer submitted a decision while you were reviewing. Please reload.',
      moderationActionError: 'Could not complete moderation action.',
      moderationReaderReportHint: 'Reader reports do not unpublish the biography. It stays visible until you freeze it or remove it.',
      dismissReportKeepPublished: 'Dismiss report (keep published)',
      confirmDismissReport: 'Dismiss this report?',
      confirmDismissReportDetail: 'The biography stays published. The author will not be notified.',
      notifyReportDismissed: 'A reader report on your biography was reviewed and dismissed.',
      freezeAndNotifyAuthor: 'Freeze and notify author',
      confirmFreezeAndNotify: 'Freeze and notify the author?',
      confirmFreezeAndNotifyDetail: 'The biography stays published but becomes read-only for the author. Your message will be sent.',
      confirmRequestRevision: 'Ask the author to revise',
      confirmRequestRevisionDetail: 'The biography leaves the public catalog. The author has 30 days to send a revision. It does not come back into view while that is open.',
      appealUphold: 'Accept the appeal',
      appealReject: 'Reject the appeal',
      appealReason: 'Reason for the appeal',
      reviewNotifyError: 'Decision saved, but the author could not be notified.',
      notifyFrozenFromReport: 'Your biography was frozen following a reader report. Please check your notifications.',
      moderationFreezeWhileReviewingDetail: 'The biography becomes read-only for the author and the report is closed.',
      takeOwnership: 'Take ownership',
      takingOwnership: 'Taking ownership…',
      approveAndPublish: 'Approve & publish',
      publishWithWarning: 'Publish with warning',
      returnToAuthor: 'Return to author',
      removeBiography: 'Remove biography',
      messageToAuthor: 'Message to author',
      messageToAuthorPlaceholder: 'Explain what needs to be corrected…',
      confirmApprove: 'Approve and publish?',
      confirmApproveDetail: 'The biography will be published and the author notified.',
      confirmPublishWarning: 'Publish with warning?',
      confirmPublishWarningDetail: 'The biography will be published but the author will receive a content guidelines reminder.',
      confirmReturn: 'Return to author?',
      confirmReturnDetail: 'The biography will be returned to draft and the author will receive your message.',
      confirmRemove: 'Remove biography?',
      confirmRemoveDetail: 'This will permanently remove the biography. The author will be notified. This action cannot be undone.',
      confirmAction: 'Confirm',
      cancelAction: 'Cancel',
      internalNotesPlaceholder: 'Add internal notes (not visible to users)…',
      saveNotes: 'Save notes',
      savingNotes: 'Saving…',
      notesSaved: 'Notes saved',
      notifyPublished: 'Your biography has been reviewed and published.',
      notifyPublishedWarning: 'Your biography has been published. Please review our content guidelines for future reference.',
      notifyReturned: 'Your biography has been returned for revision.',
      notifyRemoved: 'Your biography has been removed for violating our content guidelines.',
      assignedToYou: 'Assigned to you',
      assignedToOther: 'Assigned to another reviewer',
      usersTitle: 'User Management',
      usersSubtitle: 'Manage user roles and accounts',
      usersNavLink: 'Users',
      usersSearchPlaceholder: 'Search by name or email…',
      usersColAvatar: 'Avatar',
      usersColName: 'Name',
      usersColEmail: 'Email',
      usersColRole: 'Role',
      usersColJoined: 'Joined',
      usersColBiographies: 'Biographies',
      usersColActions: 'Actions',
      usersSaveRole: 'Save role',
      usersRoleUser: 'User',
      usersRoleReviewer: 'Reviewer',
      usersRoleAdmin: 'Admin',
      usersRoleSuperAdmin: 'Super Admin',
      usersChangeRoleTitle: 'Change role',
      usersChangeRoleMessage: "Change {name}'s role from {old} to {new}?",
      usersChangeRoleFrom: 'from',
      usersChangeRoleTo: 'to',
      usersRoleUpdated: 'Role updated successfully',
      usersCannotChangeSelf: 'You cannot change your own role.',
      usersCannotChangeSelfTooltip: 'You cannot change your own role',
      usersPrev: 'Previous',
      usersNext: 'Next',
      usersPageOf: 'of',
      usersAccessDenied: 'Access Denied',
      usersAccessDeniedMessage: 'This page is restricted to super administrators.',
      usersPageRestrictedToAdmins: 'This page is restricted to administrators.',
      usersRedirectingIn: 'Redirecting in',
      usersLoadError: 'Failed to load users.',
      usersColStatus: 'Account',
      usersStatusActive: 'Active',
      usersStatusSuspended: 'Suspended',
      usersStatusWaitlist: 'Waitlist',
      usersFilterAll: 'All accounts',
      usersGrantAccess: 'Grant access',
      usersSelectVisible: 'Select visible',
      usersSelectOldest: 'Select oldest',
      usersOldestCount: 'How many of the earliest registrations?',
      usersGrantConfirmTitle: 'Grant access to these accounts?',
      usersGrantConfirmDetail:
        '{count} people will be able to sign in and write. Each will receive an email. Already-active accounts are skipped.',
      usersToastGranted: 'Access granted: {granted}. Skipped (already active): {skippedActive}.',
      usersGrantNoneSelected: 'Select at least one waitlist account.',
      usersSuspend: 'Suspend',
      usersReinstate: 'Reinstate',
      usersDeleteUser: 'Delete user',
      usersConfirmSuspendTitle: 'Suspend this account?',
      usersConfirmSuspendDetail:
        'The user will be signed out, unable to log in, and their public biography will be hidden. An email will be sent to the user.',
      usersConfirmReinstateTitle: 'Reinstate this account?',
      usersConfirmReinstateDetail: 'The user will be able to log in again. An email will be sent to the user.',
      usersConfirmDeleteTitle: 'Delete this user permanently?',
      usersConfirmDeleteDetail:
        'This removes the account and associated data. This cannot be undone. An email will be sent to the user.',
      usersToastSuspended: 'Account suspended.',
      usersToastReinstated: 'Account reinstated.',
      usersToastDeleted: 'User deleted.',
      usersActionFailed: 'Action failed. Try again.',
      usersReviewerLanguages: 'Review languages',
      usersReviewerLanguagesSaved: 'Reviewer languages updated.',
      usersReviewerLanguagesError: 'Could not update reviewer languages.',
      overviewTitle: 'Admin Overview',
      overviewSubtitle: 'Platform health and key statistics at a glance',
      navOverview: 'Overview',
      navModeration: 'Moderation',
      navBiographies: 'Biographies',
      navPublicCatalog: 'Public catalogue',
      navReview: 'Review Queue',
      navUsers: 'Users',
      navAiStats: 'AI Stats',
      reviewPageTitle: 'Biography Review Queue',
      reviewPageSubtitle:
        'Author revision queue after AI screening — does not include reader reports (see Moderation).',
      reviewColSubject: 'Subject',
      reviewColTitle: 'Title',
      reviewColAuthor: 'Author',
      reviewColLanguage: 'Language',
      reviewColType: 'Type',
      reviewColSubmitted: 'Submitted',
      reviewColRead: 'Read',
      reviewColActions: 'Actions',
      reviewApprove: 'Approve',
      reviewReject: 'Reject',
      reviewConfirmReject: 'Confirm Reject',
      reviewCancelReject: 'Cancel',
      reviewReasonLabel: 'Rejection reason',
      reviewReasonPlaceholder: 'Explain why the biography is being returned for revision…',
      reviewReasonRequired: 'Please provide a reason (at least 10 characters).',
      reviewEmpty: 'No biographies awaiting review',
      reviewEmptySubtitle: 'All caught up! There are no biographies in the review queue right now.',
      reviewLoadError: 'Failed to load the review queue.',
      reviewApproveError: 'Failed to approve biography.',
      reviewRejectError: 'Failed to reject biography.',
      reviewFlaggedPassages: 'flagged passages',
      reviewApprovePassage: 'Approve passage',
      reviewRejectPassage: 'Reject passage',
      reviewAllPassagesReviewed: 'All passages reviewed — ready to decide',
      reviewAiReason: 'AI reason',
      aiStatsPageTitle: 'AI Usage Statistics',
      aiStatsPageSubtitle: 'Monitor AI feature usage across all users',
      aiStatsDataNote: 'Note: usage data is retained for 30 days.',
      aiStatsFilterToday: 'Today',
      aiStatsFilterLast7: 'Last 7 days',
      aiStatsFilterLast30: 'Last 30 days',
      aiStatsFilterAllTime: 'All time',
      aiStatsTotalRequests: 'Total AI requests',
      aiStatsUniqueUsers: 'Unique users',
      aiStatsMostUsedAction: 'Most used action',
      aiStatsAvgPerUser: 'Avg requests / user',
      aiStatsSection1: 'Summary',
      aiStatsSection2: 'Usage by action type',
      aiStatsSection3: 'Top users by AI usage',
      aiStatsSection4: 'Daily usage (last 14 days)',
      aiStatsColAction: 'Action',
      aiStatsColCount: 'Requests',
      aiStatsColName: 'Name',
      aiStatsColEmail: 'Email',
      aiStatsColTotalRequests: 'Total requests',
      aiStatsColLastUsed: 'Last used',
      aiStatsColDate: 'Date',
      aiStatsColUniqueUsers: 'Unique users',
      aiStatsNoData: 'No data for this period.',
      aiStatsLoadError: 'Failed to load AI statistics.',
      aiStatsNever: 'Never',
      statTotalUsers: 'Total Users',
      statNewThisWeek: 'New this week',
      statActiveThisMonth: 'Active this month',
      statTotalBiographies: 'Total Biographies',
      statPublished: 'Published',
      statUnderReview: 'Under Review',
      statRemoved: 'Removed',
      statOpenReports: 'Open Reports',
      statInReview: 'In Review',
      statResolvedThisWeek: 'Resolved this week',
      sectionUsers: 'Users',
      sectionBiographies: 'Biographies',
      sectionModeration: 'Moderation',
      sectionQuickActions: 'Quick Actions',
      quickActionModeration: 'Go to Moderation',
      quickActionUsers: 'Manage Users',
      quickActionBiographies: 'View Biographies',
      quickActionPublicCatalog: 'Open public catalogue',
      quickActionReview: 'Review Queue',
      guardAccessDenied: 'Access Denied',
      guardAccessDeniedMessage: 'You do not have permission to access this area.',
      guardRedirectingIn: 'Redirecting in {seconds}s…',
      overviewPeriodLast7Days: 'Last 7 days',
      overviewPeriodLast30Days: 'Last 30 days',
      overviewParseErrorBanner: '{count} {count, plural, one {biography} other {biographies}} published in the last 7 days bypassed AI screening due to a parse error. These may require manual review.',
      overviewKbDriftBanner:
        'Echo is on knowledge base version {indexed}, the deployed manual is {build}. Re-seed so answers match the manual.',
      overviewKbSeedAction: 'Re-seed Echo knowledge',
      maintenanceSection: 'Maintenance',
      maintenanceTitle: 'Site maintenance mode',
      maintenanceDescription:
        'When enabled, visitors see a maintenance page. Administrators can still use the whole site.',
      maintenanceEnabledLabel: 'Maintenance on',
      maintenanceDisabledLabel: 'Maintenance off',
      maintenanceConfirmTitle: 'Turn on maintenance mode?',
      maintenanceConfirmDetail: 'The site will be visible only to administrators.',
      maintenanceLastChanged: 'Last changed by {who} on {when}',
      maintenanceNever: 'never',
      maintenanceUnknownActor: 'unknown',
      maintenanceLoadError: 'Could not load maintenance status.',
      maintenanceSaveError: 'Could not update maintenance status.',
      overviewViewAffected: 'View affected biographies',
      reviewConflictTitle: 'Another reviewer is working on this',
      reviewConflictDescription: 'Another reviewer has this biography open. Proceeding will override their lock and submit your decision.',
      reviewConflictCancel: 'Cancel',
      reviewConflictProceed: 'Proceed anyway',
      reviewInReviewLabel: 'In review',
      reviewUndo: 'Undo',
      reviewPassagesRemaining: '{count} remaining',
      reviewCauseFlagged: 'The automatic check raised a flag: read the whole text.',
      reviewCauseFailed: 'The automatic check did not work: repeat it or read the whole text.',
      reviewCauseTextChanged: 'The text changed during the check: repeat it.',
      reviewCauseIncomplete: 'The check did not cover the whole text: repeat it or read everything.',
      reviewChecking: 'Automatic check in progress',
      reviewNoReader: 'No reviewer for this language',
      reviewAssignedTo: 'Assigned to {name}',
      reviewUnassigned: 'Not assigned',
      reviewRetry: 'Repeat the check',
      reviewRetryStarted: 'Check started. If the text passes, the biography is published automatically.',
      reviewRetryError: 'The check could not start. Try again in a minute.',
      reviewRetryNoCover: 'The cover photo is missing: the check cannot start.',
      reviewNeedsNewCheck: 'Not published: the current text has not been checked. Repeat the check first.',
      reviewSeverity1: 'Minor',
      reviewSeverity2: 'Moderate',
      reviewSeverity3: 'Serious',
      reviewPassageApproved: 'Passage approved',
      reviewPassageRejected: 'Passage rejected',
      reviewPassageNoText: 'The check did not say which sentence: read the whole text.',
      reviewPassageNotFound: '(not found in the text: look for it by hand)',
      reviewOpenText: 'Read the text with the passages highlighted',
      reviewTextNote: 'This is the whole text that will be published.',
      reviewPhotosTitle: 'Photos',
      reviewPhotosNote: 'Photos are checked automatically before publication, but the check can be wrong: look at them before approving.',
      reviewPhotosError: 'Some photos could not be loaded. Reload the page before approving.',
      reviewLanguageTitle: 'Not one of your languages',
      reviewLanguageText: 'This text is in “{language}”, which is not among your review languages. Approve only if you really understood it.',
      reviewLanguageProceed: 'Approve anyway',
      reviewExpand: 'Show the flagged passages',
      reviewCollapse: 'Hide the flagged passages',
      reviewCausePhotos: 'Some photos could not be checked: repeat the check or look at all of them.',
      reviewCauseAuthor: 'Minor doubts: the author asked for a person to decide.',
      reviewCauseAfterRequest: 'Corrected after a request for changes: check that the correction is enough.',
      reviewPhotoFlagged: 'The doubt is about this photo: open the text and photos to see it.',
      reviewTranslate: 'Emergency translation',
      reviewTranslateIntro: 'For use only when nobody who reads this language is available. A translation can soften or miss an offence: if in doubt, ask someone who knows the language.',
      reviewTranslateReaders: 'These reviewers read this language: {names}. The normal way is to give them the case. Continue only if they are not available.',
      reviewTranslateConfirm: 'They are not available: translate',
      reviewTranslateProgress: 'Translating: part {done} of {total}',
      reviewTranslateDone: 'Machine translation. Its use has been recorded in the case.',
      reviewTranslateMissing: '(not translated: read the original)',
      reviewTranslateError: 'The translation stopped. Try again.',
      reviewTranslateNoCase: 'There is no open case for this biography: repeat the check from the queue first.',
      reviewTranslateRetry: 'Continue the translation',
      reviewTranslateLabel: 'Translation',
      reviewBlocks: {
        freeflow: 'Text',
        final_version: 'Final version',
        title_and_names: 'Title and names',
        photo_captions: 'Photo captions',
        life_events: 'Life events',
        relations: 'Relations',
        dedication: 'Dedication',
        epigraph: 'Epigraph',
        preface: 'Preface',
        epilogue: 'Epilogue',
        acknowledgements: 'Acknowledgements',
        specific_credits: 'Credits',
      },
      reportLockWarning: 'This report is assigned to another moderator.',
      usersNoUsersFound: 'No users found',
      bioPageTitle: 'All Biographies',
      bioPageSubtitle: 'Browse, search, and manage all biographies in the system',
      bioSearchPlaceholder: 'Search by title or author…',
      bioFilterStatus: 'Status',
      bioFilterType: 'Type',
      bioFilterSort: 'Sort',
      bioFilterAll: 'All',
      bioStatusDraft: 'Draft',
      bioStatusPublished: 'Published',
      bioStatusUnderReview: 'Under Review',
      bioStatusPdfDraft: 'PDF draft',
      bioStatusLockedPendingScreening: 'Pending screening',
      bioStatusRemoved: 'Removed',
      bioStatusSuspendedPendingVerification: 'Suspended pending verification',
      bioStatusRevisionRequested: 'Revision requested',
      bioStatusRevisionPendingReview: 'Revision pending review',
      bioStatusRevisionOverdue: 'Revision overdue',
      bioTypeAll: 'All types',
      bioTypeAutobiography: 'Autobiography',
      bioTypeDeceased: 'Deceased',
      bioSortNewest: 'Newest first',
      bioSortOldest: 'Oldest first',
      bioSortRecentlyPublished: 'Recently published',
      bioSortMostViews: 'Most views',
      bioCountOne: '{count} biography',
      bioCountOther: '{count} biographies',
      usersCountOne: '{count} user',
      usersCountOther: '{count} users',
      bioColTitle: 'Title',
      bioColAuthor: 'Author',
      bioColType: 'Type',
      bioColStatus: 'Status',
      bioColViews: 'Views',
      bioColCreated: 'Created',
      bioColPublished: 'Published',
      bioColActions: 'Actions',
      bioActionView: 'View',
      bioNoResults: 'No biographies found.',
      bioLoadError: 'Failed to load biographies.',
      bioPrev: 'Previous',
      bioNext: 'Next',
      bioPageOf: 'of',
      bioPanelTitle: 'Biography Details',
      bioPanelSection1: 'Biography Info',
      bioPanelSection2: 'Content Preview',
      bioPanelSection3: 'Admin Actions',
      bioPanelAuthor: 'Author',
      bioPanelEmail: 'Email',
      bioPanelType: 'Type',
      bioPanelStatus: 'Status',
      bioPanelPrivacy: 'Privacy',
      bioPanelCreated: 'Created',
      bioPanelUpdated: 'Updated',
      bioPanelShareToken: 'Share token',
      bioPanelNoContent: 'No content sections found.',
      bioPanelOpenFull: 'Open full biography',
      bioPrivatePrivacy: 'Private',
      bioFamilyPrivacy: 'Family',
      bioPublicPrivacy: 'Public',
      bioActionForcePublish: 'Force publish',
      bioActionSetDraft: 'Set to draft',
      bioActionRemove: 'Remove biography',
      bioActionRestore: 'Restore biography',
      bioActionForcePublishConfirm: 'Force publish this biography?',
      bioActionForcePublishDetail: 'The biography will be published immediately and the author will be notified.',
      bioActionSetDraftConfirm: 'Return to draft?',
      bioActionSetDraftDetail: 'The biography will be returned to draft and the author will be notified.',
      bioActionRemoveConfirm: 'Remove this biography?',
      bioActionRemoveDetail: 'The biography will be hidden from all non-staff users. The author will be notified. This action can be reversed.',
      bioActionRestoreConfirm: 'Restore this biography?',
      bioActionRestoreDetail: 'The biography will be restored to draft and the author can review and republish it.',
      bioActionConfirm: 'Confirm',
      bioActionCancel: 'Cancel',
      bioNotifyForcePublished: 'Your biography has been published by an administrator.',
      bioNotifySetDraft: 'Your biography has been returned to draft by an administrator.',
      bioNotifyRemoved: 'Your biography has been removed by an administrator.',
      bioNotifyRestored: 'Your biography has been restored. You can review and republish it.',
      bioActionSuccess: 'Action completed successfully.',
      bioActionError: 'Failed to complete action.',
      bioActionFreeze: 'Freeze biography',
      bioActionUnfreeze: 'Unfreeze biography',
      bioActionFreezeConfirm: 'Freeze this biography?',
      bioActionFreezeDetail: 'The biography will become read-only for the author. The author will be notified. This action can be reversed.',
      bioActionUnfreezeConfirm: 'Unfreeze this biography?',
      bioActionUnfreezeDetail: 'The author will regain full editing access. The author will be notified.',
      bioNotifyFrozen: 'Your biography has been frozen by an administrator and is now read-only.',
      bioNotifyUnfrozen: 'Your biography has been unfrozen by an administrator. You can now edit it again.',
      bioStatusFrozen: 'Frozen',
    },
    publicBiographies: {
      pageTitle: 'Published Biographies',
      pageSubtitle: 'Discover life stories shared with the world.',
      searchPlaceholder: 'Search by title or author…',
      filterLanguage: 'Language',
      filterType: 'Type',
      filterAll: 'All',
      typeAutobiography: 'Autobiography',
      typeMemorial: 'Memorial',
      provisionalMark: 'In the first 30 days',
      pioneer: 'Pioneer',
      featured: 'Featured',
      langAll: 'All languages',
      chaptersCount: 'Chapters',
      publishedOn: 'Published',
      readBiography: 'Read biography',
      noResults: 'No biographies found',
      noResultsSubtitle: 'Try adjusting your search or filters.',
      loading: 'Loading biographies…',
      errorLoading: 'Failed to load biographies.',
      untitled: 'Untitled Biography',
      unknownAuthor: 'Unknown Author',
      featuredTitle: 'Featured Stories',
      mostReadTitle: 'Most Read',
      discoverTitle: 'Discover',
      signIn: 'Sign in',
      startBiography: 'Start your biography',
      viewsCount: 'views',
      langOriginal: 'Original language',
      availableIn: 'Available in',
      moreLanguagesAria: '{count} more languages',
    },
    pwa: {
      installBannerText: 'Add Biography Library to your home screen',
      installButton: 'Install',
      dismissButton: 'Dismiss',
      iosInstallText: "To install: tap the Share button (\u{1F4E4}) then 'Add to Home Screen'",
    },
    meta: {
      tagline: 'Because every life deserves to be remembered',
    },
    notifications: {
      title: 'Notifications',
      empty: 'You have no notifications right now. Check back later.',
      markAllRead: 'Mark all as read',
      markAsRead: 'Mark as read',
      unreadCount: '{count} unread',
      open: 'Open',
      justNow: 'Just now',
      biographyAutoPublished: 'Your biography has been reviewed and published automatically.',
      reviewAssigned: 'A biography has been assigned to you for review.',
    },
    errors: {
      title: 'Something went wrong',
      description: 'An unexpected error occurred. Your work has been saved automatically.',
      tryAgain: 'Try again',
      goToDashboard: 'Go to Home',
    },
    settings: {
      biographyType: {
        label: 'Biography type',
        autobiography: 'Autobiography',
        memorial: 'Memorial',
      },
      coverMode: {
        label: 'Cover style',
        graphic: 'Graphic (brand color)',
        photo: 'Photo (from gallery)',
        noPhotoWarning: 'No cover photo selected. Go to the photo gallery and set a photo layout to "Cover".',
      },
      slug: {
        label: 'URL slug',
        helper: 'Used in the public URL. Only lowercase letters, numbers and hyphens.',
        duplicateError: 'This slug is already in use. Please choose another.',
      },
      coverPreview: 'Cover preview',
      noCoverPhoto: 'No cover photo',
      goToPhotos: 'Add in Photos',
    },
    onboardingWizard: {
      stepProgress: 'Step {current} of {total}',
      typeSubtitle: 'Tell us who this biography is for. You will confirm your legal rights on the next step.',
      accountModelInfo:
        'Each account manages one biography only (autobiography or memorial — choose carefully). To write another biography later (e.g. your own story and a family memorial), create a separate account with a different email. Other relatives can write their own perspective on the same person with their own accounts. Once the original is published, you can add translations of it as editions: they do not need another account.',
      legalSubtitle: 'Please read and confirm each statement to continue.',
      pathTitle: 'How would you like to work?',
      pathSubtitle: 'Choose your starting path. You can change approach later.',
      pathHint: 'After this step you will get a short guided tour of the editor in your chosen language.',
      publishReadyDescription: 'Import finished text and move quickly toward publication and PDF export.',
      skipForNow: 'Skip for now',
      startTour: 'Create and start tour',
      resumeIntro: 'Resume introduction',
      resumeIntroDescription: 'Pick up the guided setup where you left off.',
      reviewIntro: 'Review introduction',
      tourCompleted: 'Tour completed — happy writing!',
      tourSkip: 'Skip tour',
      tourNext: 'Next',
      tourBack: 'Back',
      tourFinish: 'Finish',
      tourStepOptional: 'You can try the highlighted action now, or press Next to continue without it.',
      tourTryStep: 'Try it',
      tryActionHint: 'Try the highlighted action to continue.',
    },
    onboardingTour: {
      sectionsOverviewTitle: 'Chapters',
      sectionsOverviewDesc:
        'Chapters appear here when you mark a chapter title. Select one to jump to it. If the list is empty, the text is still one piece.',
      bookTitleTitle: 'Book title',
      bookTitleDesc:
        'The title is at the top of the side menu. Click it to rename the biography. The author name is just underneath.',
      privacyTitle: 'Visibility',
      privacyDesc:
        'This sits inside Tools. Click it to open a window where you can choose Private (default), Family (with a copyable link), or Public.',
      editorToolsTitle: 'Tools',
      editorToolsDesc:
        'Most editor tools are folded here: visibility, your details, notes, photos, book structure, and review. Import and Export stay above this button and are always visible.',
      echoPanelTitle: 'Write with Echo',
      echoPanelDesc:
        'Echo sits under the page. Ask questions or request a draft. The clean text goes into the biography only if you accept it.',
      editSectionTitle: 'The page',
      editSectionDesc:
        'The biography is one page. You can correct it, paste, or write directly. Echo, below, suggests changes and asks questions. The clean text goes in only if you accept it.',
      chapterTitleTourTitle: 'Chapter title',
      chapterTitleTourDesc:
        'This marks a line as a chapter title. It appears in the side list, and in the PDF it is larger and starts a new page. The text continues on the same page.',
      aiCreditsTitle: 'AI credits',
      aiCreditsDesc:
        'This counter shows how many AI-assisted actions you have left today and this week. Standard accounts have daily and weekly limits. You can turn the AI features off in Settings: doing so erases Echo’s memory for all your biographies.',
      echoVoiceTitle: 'Echo voice replies',
      echoVoiceDesc:
        'Under the black Echo bar, the speaker icon is with the microphone, on the left of the writing field. It turns spoken replies on or off; they start off. You can speak without interruptions for up to 60 minutes at a time.',
      echoVoiceFreeflowTitle: 'Echo voice replies',
      echoVoiceFreeflowDesc:
        'Open Echo from the floating button, then use the speaker icon inside the chat to mute or unmute spoken replies.',
      notesTitle: 'Notes & reminders',
      notesDesc: 'Inside Tools. Keep research notes and reminders here — separate from the published text.',
      photosTitle: 'Photos',
      photosDesc: 'Inside Tools. Add images to the gallery and attach them to chapters where needed.',
      importTextTitle: 'Import text',
      importTextDesc: 'Always visible, just above Export. Paste or upload text from Word, PDF, or a plain file.',
      exportTextTitle: 'Export PDF or text',
      exportTextDesc:
        'Export is always visible at the bottom of the side menu, next to the save status. Download PDF, TXT or DOCX. The PDF is a layout proof until the PDF review phase, where each download counts as a draft.',
      bookStructureTitle: 'Book structure',
      bookStructureDesc: 'Inside Tools. Set the cover, credits page, and layout options before exporting.',
      reviewPublicationTitle: 'Review & publication',
      reviewPublicationDesc:
        'Inside Tools. Submit the biography for review, check PDF drafts, and publish when ready.',
      freeflowEditorTitle: 'Writing area',
      freeflowEditorDesc:
        'This is your main writing space. Type freely or paste imported text, then use the tools in the side panel.',
      echoBubbleTitle: 'Echo assistant',
      echoBubbleDesc:
        'Tap the Echo button at the bottom right to open the AI assistant while you write.',
      publishImportTitle: 'Import your text',
      publishImportDesc: 'Bring your finished biography onto the platform using Import.',
      publishFinalTitle: 'Final version',
      publishFinalDesc: 'Polish your text here before moving to PDF drafts and publication.',
      publishExportTitle: 'Export',
      publishExportDesc: 'Export a draft PDF or text copy to check how your book will look.',
      mobileMenuTitle: 'Chapter & tools menu',
      mobileMenuDesc:
        'On a phone or tablet, tap the menu icon on the left of the site header to open chapters and tools. The tour opens this panel in the next steps.',
      mobileSidebarOverviewHint:
        'The chapter list and tools are in this panel. On a phone or tablet, open it with the menu icon on the left of the site header.',
      permanenceSelfTitle: 'My details',
      permanenceSelfDesc:
        'Open this to record your name, your birth, the places you have lived, and the people connected to you. This is not the story text. It stays with the record.',
      permanenceMemorialTitle: 'Who this person was',
      permanenceMemorialDesc:
        'Open this to record their name, birth and death, the places they lived, and the people connected to this life. This is not the story text. It stays with the record.',
    },
    echo: {
      hubEmpty: 'Hello! I\'m Echo. I\'ll guide you through writing your biography — by voice or text.',
      resumeBiography: 'Continue: {title}',
      resumeButton: 'Resume biography',
      newGuided: 'Tell your story with Echo, your personal AI guide, step by step.',
      newImport: 'I already have text to import',
      newPublishOnly: 'Prepare an existing text for publication',
      myBiographies: 'My biographies',
      pickBiography: 'Select biography',
      untitledBiography: 'Untitled',
      inputPlaceholder: 'Type or use the microphone…',
      statusListening: 'Listening…',
      statusSpeaking: 'Speaking…',
      statusThinking: 'I\'m thinking…',
      statusFormulatingReply: 'I\'m reading what you wrote…',
      statusWelcome: 'Write or use the mic — I\'m here to guide you',
      statusReady: 'Ready for your next question',
      statusVoiceMuted: 'Text only — voice off',
      statusPreparingReply: 'I\'m preparing a reply for you…',
      statusReadingMessage: 'I\'m still working…',
      statusWriting: 'I\'m writing…',
      statusWaitingLines: [
        'I\'m reading what you wrote…',
        'I\'m thinking it through…',
        'I\'m preparing a reply for you…',
        'I\'m still working…',
        'I\'m taking a little longer, but I haven\'t stopped…',
        'I\'m still on it, almost there…',
        'Thanks for waiting, I\'m finishing up…',
      ],
      statusStillWorking: 'I\'m taking a little longer, but I haven\'t stopped…',
      statusSlowApology: 'Thanks for waiting, I\'m finishing up…',
      statusLoadingHistory: 'Loading our conversation…',
      statusLoadingOlder: 'Loading earlier messages…',
      errorGeneric: 'Something went wrong. Please try again.',
      aiFeaturesDisabled:
        'AI features are turned off. Echo and the other assisted writing tools become available again when you turn them back on in Settings.',
      goToSettings: 'Go to Settings',
      errorRateLimitBurst: 'Too many requests in a short time. Please wait a moment and try again.',
      errorRateLimitDaily: 'You have reached today’s limit for Echo. It resets at midnight UTC.',
      errorNotAvailableForEdition: 'Echo is not available on a translation edition.',
      openEcho: 'Ask Echo',
      assistantBar: 'Echo — your writing assistant',
      panelEnlarge: 'Enlarge',
      panelReduce: 'Reduce',
      panelOpen: 'Open Echo',
      panelClose: 'Close Echo',
      closeEcho: 'Close',
      aiToolsMenu: 'AI tools',
      changePath: 'Change writing path',
      changePathTitle: 'Change writing path',
      changePathDescription: 'Your content will be preserved. You can export first if you prefer.',
      exportBeforeChange: 'Export copy first',
      confirmPathChange: 'Convert and continue',
      onboardingWelcome: 'Welcome to Biography Library. I\'m Echo — let\'s get started.',
      pathChanged: 'Writing path updated.',
      concentrationMode: 'Concentration mode',
      exitConcentration: 'Exit concentration mode',
      consultEcho: 'Echo',
      stopSpeaking: 'Stop',
      microphone: 'Microphone',
      recLabel: 'REC',
      recordingStopSend: 'Stop and send',
      recordingElapsed: 'Recording',
      recordingLimitWarning: 'Recording stops in {seconds} seconds and is sent automatically.',
      recordingLimitReached: 'The {minutes}-minute limit was reached: your recording has been sent.',
      voiceRetryTranscription: 'Retry transcription',
      voiceErrorPermission: 'Microphone access denied. Allow the microphone in your browser settings and reload the page.',
      voiceErrorEmpty: 'No speech detected. Please try again.',
      voiceErrorNetwork: 'Connection problem during transcription. Your recording is kept: tap retry.',
      voiceErrorServer: 'Transcription failed. Your recording is kept: tap retry.',
      voiceErrorExpired: 'Your session has expired. Sign in again to use the voice.',
      voiceErrorTooLong: 'The recording is too long to be transcribed. Please record a shorter message.',
      voiceErrorLimitBurst: 'Too many recordings in a row. Yours is kept: wait a minute, then tap retry.',
      voiceErrorLimitDaily: 'You have reached the limit for voice recordings over 24 hours. You can keep writing with the keyboard and use the voice again later.',
      savedRecordingTitle: 'We kept your story',
      savedRecordingDetail: 'Recorded on {when}, {length} long. It is on this device and still has to be turned into text.',
      savedRecordingDelete: 'Delete',
      savedRecordingDeleteConfirm: 'Delete this recording? You will not be able to get it back.',
      savedRecordingKeep: 'Keep it',
      muteVoice: 'Mute Echo voice',
      unmuteVoice: 'Unmute Echo voice',
      speakingBanner: 'Echo is reading aloud…',
      activeSectionContext: 'Now working on: {section}',
      sectionSwitchPrefix: '[Now on section «{section}»]',
      icebreakerHint: 'You could ask, for example:',
      icebreakerDefaultSection: 'this chapter',
      insertDraftPrompt: 'Insert this text into the editor?',
      insertDraftConfirm: 'Insert in editor',
      insertDraftDismiss: 'Later',
      insertDraftDone: 'Text inserted in the editor.',
      insertDraftCardTitle: 'Draft for {section}',
      insertDraftCardSubtitle: 'Review the text below, then insert it into your biography.',
      insertDraftLater: 'Later',
      insertDraftShowPreview: 'Show full preview',
      insertDraftHidePreview: 'Collapse preview',
      insertDraftReady: 'Draft ready',
      insertDraftSectionMismatch: 'Will be inserted in: {section} (not the chapter you are viewing now).',
      insertDraftSuccessTitle: 'Text inserted',
      insertDraftSuccessBody: 'The draft was added to your editor. You can review and edit it anytime.',
      insertDraftOpenEditor: 'Open editor',
      insertDraftDialogTitle: 'Draft inserted',
      insertDraftDialogDescription: 'Your text was added to {section}. Open the editor to review it now.',
      insertDraftContinueChat: 'Continue in chat',
      insertDraftPendingBadge: '{count} draft to insert',
      insertDraftReplaceCardTitle: 'I\'ll replace a passage',
      insertDraftReplaceCardSubtitle: 'The text below takes the place of what you already wrote. I won\'t add it at the end.',
      insertDraftReplaceConfirm: 'Replace',
      insertDraftReplacedLabel: 'It replaces:',
      insertDraftReplaceAllCardTitle: 'I\'ll replace every "{from}"',
      insertDraftReplaceAllCardSubtitle: 'On the page, every "{from}" becomes "{to}".',
      insertDraftReplaceAllConfirm: 'Replace all',
      insertDraftReplaceMissing: 'I couldn\'t find that passage, so I didn\'t add anything at the end.',
      insertDraftLocked: 'This biography is in a state where the text can\'t be changed, so I didn\'t add anything.',
      undoLastChange: 'Undo',
      undoLastChangeHint: 'Put the text back as it was before the last change',
      loadOlderMessages: 'Load older messages',
      earlierConversations: 'Earlier conversations',
      loadingOlderMessages: 'Loading…',
      ...getEchoGuideCopy('en'),
      icebreakerPools: getEchoIcebreakerPools('en'),
    },
  },
  it: {
    common: {
      loading: 'Caricamento...',
      saving: 'Salvataggio...',
      saved: 'Salvato',
      save: 'Salva',
      cancel: 'Annulla',
      delete: 'Elimina',
      edit: 'Modifica',
      create: 'Crea',
      back: 'Indietro',
      close: 'Chiudi',
      confirm: 'Conferma',
      signOut: 'Esci',
    },
    textLanguage: {
      label: 'Lingua del testo',
      toolbarButton: 'Lingua',
      toolbarAria: 'Lingua del testo: {name}',
      hint: 'La lingua in cui è scritta questa biografia. Non è la lingua dei menu.',
      interfaceLabel: 'Lingua dell\'interfaccia',
      searchPlaceholder: 'Cerca per nome o codice',
      regionLabel: 'Regione (facoltativa)',
      regionHint: 'Per esempio BR per il portoghese del Brasile.',
      noResults: 'Nessuna lingua corrisponde.',
      pdfUnavailableTitle: 'Per questa scrittura il PDF non c\'è ancora',
      pdfUnavailableBody: 'Il file di stampa non copre ancora questa scrittura. Il testo si legge qui e si può esportare come testo. Leggilo e conferma che è la versione che vuoi pubblicare.',
      declaration: 'Ho letto il testo e confermo che è la versione che voglio pubblicare.',
      confirmPublication: 'Conferma e avvia il controllo',
      heldForOriginal: 'Il controllo è passato. La traduzione sarà pubblicata quando lo sarà l\'originale.',
      originalNotPublished: 'La traduzione si invia quando l\'originale è pubblicato.',
      translationIdentical: 'Il testo è identico all\'originale: scrivi la traduzione prima di inviarla.',
    },
    translate: {
      menuItem: 'Traduci in un\'altra lingua',
      title: 'Traduci',
      instructions:
        'Traduci la tua storia in un\'altra lingua. La traduzione la fai tu, o qualcuno di cui ti fidi: Biography Library non traduce al posto tuo e non corregge il testo tradotto, perché solo chi ha scritto sa che cosa voleva dire. Il modo normale è importare da un file una traduzione già pronta e già riletta, come per l\'importazione normale; in alternativa puoi partire da una copia dell\'originale o da un foglio vuoto e scrivere o incollare tu il testo. Nell\'editor potrai sistemarlo a mano: capitoli, grassetto, corsivo e le altre funzioni della barra degli strumenti. Non ci sono né il controllo grammaticale né l\'assistente. La traduzione è una seconda edizione della stessa storia: la modifichi quando vuoi, passa lo stesso controllo dell\'originale prima di essere pubblicata e compare accanto all\'originale. Se usi un programma di traduzione automatica, rileggi tutto con attenzione prima di importare: il testo pubblicato porta il tuo nome.',
      existingTitle: 'Edizioni già presenti',
      open: 'Apri',
      originalRevised: 'Originale rivisto dopo la traduzione',
      startCopy: 'Parti da una copia dell\'originale',
      startBlank: 'Parti da un foglio vuoto',
      startImport: 'Importa una traduzione già pronta',
      create: 'Crea la traduzione',
      creating: 'Creazione…',
      notPublishedHint: 'Potrai iniziare una traduzione quando la tua storia sarà pubblicata',
      languageLabel: 'Lingua',
      bannerWriting: 'Stai scrivendo la traduzione in {language} di «{title}»',
      bannerOpenOriginal: 'Apri l\'originale',
      bannerManualOnly:
        'Qui il testo si importa già tradotto e già riletto e si sistema a mano: capitoli, grassetto, corsivo e le altre funzioni dell\'editor. In una traduzione non ci sono né il controllo grammaticale né l\'assistente.',
      bookStructureReminder:
        'Nell\'originale sono compilati: {parts}. In questa traduzione non lo sono ancora.',
      driftMessage:
        'L\'originale è stato rivisto dopo l\'ultimo allineamento di questa traduzione. Controlla se la traduzione va aggiornata.',
      driftConfirm: 'Ho controllato, è allineata',
      originalUnpublishedNote:
        'L\'originale non è pubblicato: puoi scrivere, ma potrai inviare la traduzione solo quando lo sarà di nuovo.',
      identicalSections: '{count} sezioni sono ancora uguali all\'originale',
      identicalSectionOne: '1 sezione è ancora uguale all\'originale',
      managedByOriginal: 'Gestito dall\'originale',
      coverMissingOnOriginal:
        'Questa traduzione usa la copertina dell\'originale, ma l\'originale non ne ha una. Aggiungila nella storia originale, poi torna qui.',
      noticeTitle: 'Stai scrivendo una traduzione',
      noticeUnderstood: 'Ho capito',
      photoCaptionsReminder:
        'Didascalie delle foto da tradurre: {missing} su {total}',
      deleteEdition: 'Elimina questa traduzione',
      deleteEditionConfirm: 'Eliminare questa traduzione?',
      deleteEditionConfirmBody:
        'La traduzione sarà eliminata per sempre, con il suo PDF e gli altri file. Se è pubblicata, i lettori non la troveranno più. L’originale e le sue foto non vengono toccati.',
      errorInvalidLanguage: 'Questa lingua non è accettata per il testo.',
      errorNotFound: 'La storia originale non è stata trovata.',
      errorForbidden: 'Non puoi creare una traduzione di questa storia.',
      errorOriginalIsEdition: 'Si traduce solo un originale, non un\'altra traduzione.',
      errorFrozen: 'Questa storia è congelata e non si può tradurre.',
      errorOriginalNotPublished: 'Potrai iniziare una traduzione quando la tua storia sarà pubblicata.',
      errorLanguageAlreadyPresent: 'Esiste già una versione in questa lingua.',
      errorGeneric: 'Non è stato possibile creare la traduzione. Riprova.',
      statusDraft: 'Bozza',
      statusPublished: 'Pubblicata',
      statusOther: 'In corso',
      importTitle: 'Importa testo già tradotto',
      importDescription:
        'Carica un file o incolla un testo già tradotto e già riletto. Nell\'editor lo sistemi a mano; non ci sono né il controllo grammaticale né l\'assistente.',
    },
    nav: {
      demoBiographies: 'Biografie demo',
      myBiography: 'La mia biografia',
      workspace: 'Workspace',
      dashboard: 'Home',
      biography: 'Biografia',
      settings: 'Impostazioni',
      logout: 'Esci',
      admin: 'Admin',
      reviewer: 'Revisore',
      notifications: 'Notifiche',
      darkMode: 'Modalità scura',
      decreaseFontSize: 'Riduci dimensione testo',
      increaseFontSize: 'Aumenta dimensione testo',
      signOut: 'Esci',
    },
    auth: {
      login: 'Accedi',
      register: 'Registrati',
      email: 'Email',
      password: 'Password',
      name: 'Nome',
      confirmPassword: 'Conferma Password',
      alreadyHaveAccount: 'Hai gi\u00e0 un account?',
      dontHaveAccount: 'Non hai un account?',
      signIn: 'Accedi',
      signUp: 'Registrati',
      loggingIn: 'Accesso in corso...',
      creatingAccount: 'Creazione account...',
      welcomeBack: 'Bentornato',
      createYourAccount: 'Crea il tuo account',
      registerSubtitle: 'Inizia a preservare e condividere storie di vita oggi',
      fullName: 'Nome completo',
      yourName: 'Il tuo nome',
      emailPlaceholder: 'tu@esempio.com',
      enterPassword: 'Inserisci la tua password',
      atLeastSixChars: 'Almeno 10 caratteri',
      repeatPassword: 'Ripeti la tua password',
      passwordsDoNotMatch: 'Le password non corrispondono',
      passwordMinLength: 'La password deve essere di almeno 10 caratteri',
      createOne: 'Creane uno',
      createAccount: 'Crea account',
      forgotPassword: 'Password dimenticata?',
      forgotPasswordTitle: 'Reimposta la tua password',
      forgotPasswordSubtitle: 'Inserisci il tuo indirizzo email e ti invieremo un link per reimpostare la password',
      forgotPasswordButton: 'Invia link di reimpostazione',
      forgotPasswordSending: 'Invio in corso...',
      forgotPasswordSuccess: 'Controlla la tua email',
      forgotPasswordSuccessDetail: 'Abbiamo inviato un link per reimpostare la password al tuo indirizzo email. Controlla la tua casella di posta.',
      backToLogin: 'Torna al login',
      resetPassword: 'Reimposta password',
      resetPasswordTitle: 'Imposta una nuova password',
      resetPasswordSubtitle: 'Inserisci la tua nuova password qui sotto',
      newPassword: 'Nuova password',
      confirmNewPassword: 'Conferma nuova password',
      resetPasswordButton: 'Aggiorna password',
      resetPasswordUpdating: 'Aggiornamento...',
      resetPasswordSuccess: 'Password aggiornata',
      resetPasswordSuccessDetail: 'La tua password è stata aggiornata con successo. Ora puoi accedere con la tua nuova password.',
      resetPasswordInvalidLink: 'Link non valido o scaduto',
      resetPasswordInvalidLinkDetail: 'Questo link per reimpostare la password è scaduto o è già stato utilizzato. Richiedine uno nuovo.',
      resetPasswordRequestNew: 'Richiedi un nuovo link di reimpostazione',
      resetPasswordVerifying: 'Verifica del link in corso...',
      atLeastEightChars: 'Almeno 10 caratteri',
      verifyEmailTitle: 'Verifica la tua email',
      verifyEmailSubtitle: 'Abbiamo inviato un\'email di verifica al tuo indirizzo. Controlla la tua casella di posta e clicca sul link per attivare il tuo account.',
      verifySentTo: 'Abbiamo inviato un link di conferma a',
      verifyEmailDetail: 'Non hai ricevuto l\'email? Controlla la cartella spam o reinviala qui sotto.',
      verifyEmailLinkSent: 'Ti abbiamo inviato un link di conferma. Clicca sul link nell\'email per attivare il tuo account.',
      verifyEmailAutoUpdate: 'Questa pagina si aggiornerà automaticamente dopo la conferma.',
      verifyEmailChecking: 'Verifica in corso...',
      verifyEmailAlreadyConfirmed: 'Ho già confermato, accedi',
      verifyEmailConfirmedTitle: 'Email confermata!',
      verifyEmailConfirmedDetail: 'Il tuo account è stato verificato. Ti portiamo alla Home...',
      verifyEmailFailedTitle: 'Verifica non riuscita',
      verifyEmailFailedDetail: 'Il link di conferma è scaduto o è già stato utilizzato. Richiedine uno nuovo.',
      verifyEmailResendSuccessInline: 'Email inviata! Controlla la casella di posta.',
      verifyEmailDidntReceive: 'Non hai ricevuto l\'email? Inviala di nuovo',
      resendVerification: 'Reinvia email di verifica',
      resendVerificationSending: 'Invio in corso...',
      resendVerificationSuccess: 'Email di verifica inviata',
      useAnotherEmail: 'Usa un altro indirizzo email',
      resendCooldown: 'Reinvia tra {seconds}s',
      resendNewConfirmEmail: 'Invia nuova email di conferma',
      invalidCredentials: 'Email o password non corretta. Controlla e riprova.',
      emailNotVerified: 'Email non verificata',
      emailNotVerifiedDetail: 'Per favore verifica il tuo indirizzo email per accedere alla Home.',
      mustAcceptTerms: 'Obbligatorio — devi accettare i termini per continuare',
      accountSuspended:
        'Il tuo account è stato sospeso. Se pensi sia un errore, rispondi all’email che hai ricevuto.',
      registrationLanguage: 'La tua lingua',
      registrationLanguageHint:
        'Email, onboarding e interfaccia useranno questa lingua. La scelta non potrà essere modificata.',
      registrationLanguageAlertTitle: 'La lingua non potrà essere modificata',
      registrationLanguageAlertMessage:
        'La lingua selezionata verrà usata per email, onboarding e tutta l\'app. Dopo la registrazione non potrai più cambiarla.',
      passwordRequirementsTitle: 'Requisiti della password',
      passwordReqMinLength: 'Almeno 10 caratteri',
      passwordReqLowercase: 'Una lettera minuscola (a-z)',
      passwordReqUppercase: 'Una lettera maiuscola (A-Z)',
      passwordReqDigit: 'Una cifra (0-9)',
      passwordReqSymbol: 'Un simbolo (per esempio ! ? # %)',
      passwordMissingPrefix: 'Manca: ',
      passwordMissingConjunction: ' e ',
      passwordMissingMinLength: 'almeno 10 caratteri',
      passwordMissingLowercase: 'una lettera minuscola',
      passwordMissingUppercase: 'una lettera maiuscola',
      passwordMissingDigit: 'una cifra',
      passwordMissingSymbol: 'un simbolo (per esempio ! ? # %)',
      passwordValid: 'Password valida',
      passwordPwned:
        'Questa password compare in elenchi di password compromesse: scegline un\'altra',
      passwordWeakCharacters:
        'La password deve contenere almeno una lettera minuscola, una maiuscola, una cifra e un simbolo',
      passwordWeakGeneric: 'La password non rispetta tutti i requisiti di sicurezza',
      showPassword: 'Mostra password',
      hidePassword: 'Nascondi password',
    },
    waitlist: {
      landingTitle: 'Entra in lista d’attesa',
      landingLead:
        'Registrati ed entra nella nostra lista d’attesa. Apriremo gradualmente la piattaforma in base alla data di registrazione: se vuoi essere tra i pionieri di Biography Library, iscriviti ora.',
      landingBeta: 'La piattaforma è in versione beta: alcune parti potrebbero non funzionare correttamente.',
      alreadyHaveAccess: 'Hai già l’accesso? Accedi',
      holdingTitle: 'Sei in lista d’attesa',
      holdingLead:
        'Apriremo l’accesso gradualmente, partendo da chi si è iscritto prima. Riceverai un’email quando sarà il tuo turno. Non dovrai registrarti di nuovo.',
      registeredOn: 'Ti sei registrato il {date}.',
      holdingBeta: 'La piattaforma è in versione beta: alcune parti potrebbero non funzionare correttamente.',
      betaBanner: 'Biography Library è in versione beta. Alcune parti potrebbero non funzionare correttamente.',
      localSaveBanner: 'Dopo ogni sessione di scrittura, salva una copia sul computer.',
      exportHint: 'Nell’editor apri Esporta e scarica un file di testo UTF-8 e un PDF.',
      loginNotice:
        'Biography Library è in versione beta. Alcune parti potrebbero non funzionare correttamente. Dopo ogni sessione di scrittura, salva una copia sul computer. Nell’editor apri Esporta e scarica un file di testo e / o un PDF.',
      loginNoticeClose: 'Ho capito',
    },
    accountSettings: {
      language: 'Lingua',
      languageLockedHint: 'Scelta in registrazione e non modificabile.',
      appearance: 'Aspetto',
      fontSize: 'Dimensione del carattere',
      fontSizeSmall: 'Piccolo (90%)',
      fontSizeNormal: 'Normale (100%)',
      fontSizeLarge: 'Grande (115%)',
      fontSizeExtraLarge: 'Extra-grande (130%)',
      aiFeatures: 'Funzioni IA',
      aiFeaturesDescription:
        'Echo e gli strumenti di scrittura. Se le disattivi, la memoria di Echo viene cancellata per tutte le tue biografie.',
      aiFeaturesPurgeRetry:
        'Le funzioni IA sono spente, ma la memoria di Echo non è stata cancellata del tutto. Riprova.',
      account: 'Account',
      dangerZone: 'Zona pericolosa',
    },
    dashboard: {
      title: 'Le Mie Biografie',
      createBiography: 'Crea Nuova Biografia',
      noBiographies: 'Inizia a preservare la tua storia',
      noBiographiesSubtitle: 'Crea la tua prima biografia per iniziare',
      totalBiographies: 'Biografie Totali',
      wordsWritten: 'Parole Scritte',
      completedSections: 'Sezioni Completate',
      lastUpdated: 'Ultimo Aggiornamento',
      draft: 'Bozza',
      sectionsComplete: 'Sezioni Complete',
      finalVersion: 'Versione Finale',
      statusRemoved: 'Rimossa',
      private: 'Privata',
      family: 'Famiglia',
      public: 'Pubblica',
      welcome: 'Benvenuto',
      yourWorkspace: 'Il tuo spazio di lavoro per le biografie',
      yourBiographies: 'Le Tue Biografie',
      tryAgain: 'Riprova',
      drafts: 'Bozze',
      status: 'Stato',
      visibility: 'Visibilità',
      progress: 'Progresso',
      statusPublished: 'Pubblicata',
      statusUnderReview: 'In revisione',
      statusPdfDraft: 'Bozza PDF',
      statusLockedPendingScreening: 'In attesa di screening',
      statusSuspendedPendingVerification: 'Sospesa in verifica',
      statusRevisionRequested: 'Revisione richiesta',
      statusRevisionPendingReview: 'Revisione in esame',
      statusRevisionOverdue: 'Revisione scaduta',
      underReviewMessage: 'Il nostro team sta esaminando la tua biografia. Sarai informato dell\'esito.',
      untitledBiography: 'Biografia senza titolo',
      goToWorkspace: 'Vai al Workspace',
      continueWriting: 'Continua a scrivere',
      startWriting: 'Inizia',
      continueLastSection: 'Continua Ultima Sezione',
      updateAvailabilityMessage: 'Puoi aggiungere un nuovo capitolo alla tua biografia una volta all\'anno, per raccontare ciò che è cambiato nella tua vita.',
      oneBiographyLimit: 'Hai già una biografia. Ogni account può averne una sola, per mantenere focus e qualità.',
      nextChapterAvailableNow: 'Puoi aggiungere un nuovo capitolo alla tua biografia.',
      nextChapterAvailableOn: 'Prossimo capitolo disponibile il {date}.',
      nextChapterCooldownDays: 'Mancano {days} giorni al prossimo capitolo.',
    },
    biography: {
      newBiography: 'Nuova Biografia',
      biographyTitle: 'Titolo della Biografia',
      titlePlaceholder: 'Es. La mia storia - puoi cambiare il titolo successivamente',
      selectLanguage: 'Lingua del Contenuto',
      privacyLevel: 'Livello di Privacy',
      createButton: 'Crea Biografia',
      creating: 'Creazione...',
      deleteTitle: 'Elimina Biografia',
      deleteMessage: 'Sei sicuro di voler eliminare questa biografia? Questa azione non pu\u00f2 essere annullata.',
      deleting: 'Eliminazione...',
      sections: 'Sezioni',
      todos: 'Da Fare',
      notes: 'Note',
      aiSuggestions: 'Suggerimenti AI',
      aiTimeout: "L'AI impiega troppo tempo. Riprova.",
      shareLink: 'Condividi Link',
      export: 'Esporta',
      exporting: 'Esportazione...',
      continueWriting: 'Continua a Scrivere',
      untitled: 'Senza titolo',
      updated: 'Aggiornato',
      startDescription: 'Inizia una nuova biografia per catturare e preservare una storia di vita.',
      onlyYouCanAccess: 'Solo tu puoi accedere',
      shareWithFamily: 'Condividi con i familiari verificati',
      anyoneWithLink: 'Chiunque con il link pu\u00f2 visualizzare',
      enterTitle: 'Inserisci un titolo',
      failedToCreate: 'Impossibile creare la biografia',
      notFound: 'Biografia non trovata.',
      returnToDashboard: 'Torna alla Home',
      startWritingButton: 'Inizia a Scrivere',
      titleLabel: 'Titolo',
      privacyLabel: 'Privacy',
      subjectNameLabel: 'Nome protagonista',
      subjectNamePlaceholder: 'es., Francesco Brignole',
      writerNameLabel: 'Nome autore',
      writerNamePlaceholder: 'Il tuo nome come autore',
      writtenBy: 'Scritto da',
      memorialDetailsSubtitle: 'Di chi parla questa biografia e chi la sta scrivendo?',
      addAuthorName: 'Aggiungi nome autore…',
    },
    writingModeOnboarding: {
      stepTitle: 'Come vuoi scrivere?',
      stepSubtitle: 'Scegli come iniziare la tua biografia. Potrai sempre esportare e reimportare i tuoi contenuti in seguito.',
      writeHereTitle: 'Scrivi su Biography Library',
      writeHereDescription: 'Componi la tua biografia direttamente qui. Ti guideremo attraverso i capitoli, oppure puoi scrivere liberamente.',
      guidedChaptersLabel: 'Guidami attraverso i capitoli',
      guidedChaptersDescription: 'Approccio strutturato: infanzia, famiglia, istruzione, carriera e altro — un capitolo alla volta.',
      freewritingLabel: 'Scrivo liberamente',
      freewritingDescription: 'Scrittura libera. Nessuna struttura fissa. Scrivi o ditta nel tuo stile.',
      importTitle: 'Importa un testo esistente',
      importDescription: 'Hai già una biografia scritta o un documento. Importalo e usa Biography Library come archivio.',
      continueButton: 'Inizia a scrivere',
      backButton: 'Indietro',
    },
    modeSwitchWarning: {
      step1Title: 'Attenzione: cambiare modalità eliminerà i tuoi contenuti attuali',
      step1Message: 'Se passi da {from} a {to}, tutto il testo che hai scritto in {from} sarà eliminato definitivamente. Questa azione non può essere annullata.',
      step1Confirm: 'Ho capito, continua',
      step2Title: 'Esporta i tuoi contenuti prima di cambiare',
      step2Message: 'Prima di eliminare i tuoi contenuti in {from}, ti consigliamo vivamente di esportarli. Potrai reimportarli nella nuova modalità.',
      step2ExportButton: 'Esporta i miei contenuti ora (.txt e .docx)',
      step2SkipButton: 'Ho già una copia, salta l\'esportazione',
      step2Exporting: 'Esportazione in corso...',
      step3Title: 'Eliminare definitivamente i contenuti in {from}?',
      step3Message: 'Stai per eliminare definitivamente tutti i tuoi contenuti in {from}. Questa operazione non può essere recuperata.',
      step3Checkbox: 'Capisco che i miei contenuti saranno eliminati e questa operazione non può essere annullata.',
      step3Confirm: 'Elimina e cambia modalità',
      step3Cancel: 'Mantieni i miei contenuti, torna indietro',
      step3Deleting: 'Eliminazione in corso...',
      fromSections: 'sezioni',
      fromFreeflow: 'scrittura libera',
      toSections: 'sezioni',
      toFreeflow: 'scrittura libera',
      goBack: 'Torna indietro',
    },
    exportDialog: {
      title: 'Esporta Biografia',
      description: 'Scegli il formato. Esce tutto il foglio.',
      exportReviewLocked: 'L\'esportazione è in pausa finché la biografia è in revisione. Potrai scaricarla di nuovo quando il controllo è finito.',
      pdfPreview: 'Anteprima PDF',
      previewAction: 'Anteprima',
      previewGenerating: 'Creazione dell\'anteprima...',
      pdfNotice: 'L\'esportazione in PDF è disponibile solo una volta che la biografia è stata completata e approvata. Per ora puoi esportare nei formati TXT, RTF e DOCX.',
      formatLabel: 'Formato di esportazione',
      contentLabel: 'Selezione contenuto',
      allSections: 'Biografia completa (tutte le sezioni)',
      completedSections: 'Solo sezioni completate',
      customSections: 'Seleziona sezioni specifiche',
      additionalOptions: 'Opzioni aggiuntive',
      separateFiles: 'Dividi in file separati per sezione (archivio .zip)',
      includeNotesTodos: 'Includi note e promemoria',
      cancel: 'Annulla',
      export: 'Esporta',
      exporting: 'Esportazione...',
      noSectionsError: 'Nessuna sezione da esportare.',
      exportError: 'Errore durante l\'esportazione. Riprova.',
      fontLoadError: 'Font non disponibile — esportazione annullata. Ricarica la pagina e riprova.',
      pdfFormat: 'PDF - Documento completo formattato',
      pdfB5Standard: 'PDF B5 (176×250mm)',
      txtFormat: 'TXT - Testo semplice senza formattazione',
      rtfFormat: 'RTF - Testo con formattazione base',
      docxFormat: 'DOCX - Documento Word',
      emptySection: '(vuota)',
      createdWith: 'Creato con Biography Library',
      allRightsReserved: '© {year} tutti i diritti riservati',
      preface: 'Prefazione',
      epilogue: 'Epilogo',
      acknowledgements: 'Ringraziamenti',
      specificCredits: 'Crediti',
      backCoverDescription:
        'Questa biografia è stata gestita con Biography Library, l’archivio digitale della memoria umana che offre liberamente gli strumenti per creare e preservare la propria storia o quella di una persona cara.',
      backCoverPropertyStatement:
        'Il testo di questa biografia è proprietà esclusiva dell’autore, che mantiene ogni diritto di agire contro qualsiasi uso non autorizzato, incluso l’uso per addestramento di sistemi di IA.',
      backCoverAiStatement:
        "Biography Library vieta l’uso dei contenuti ospitati sui propri server per text mining, addestramento IA o machine learning, ai sensi della Legge svizzera sul diritto d’autore (LDA) e del diritto esclusivo d’uso dell’autore previsto dal diritto svizzero.",
      backCoverFooter: 'Biography Library · biographylibrary.org',
      rightsReserved: "Tutti i diritti riservati.",
      rightsLicensed: "Alcuni diritti riservati: {license}.",
      backCoverLicenseStatement: "Il testo di questa biografia appartiene a chi l’ha scritto, che lo condivide con la licenza indicata qui sopra. Chi lo usa deve rispettarne le condizioni; ogni altro uso richiede il permesso dell’autore. Testo della licenza:",
      unprintableCharacters: "Il libro non può stampare questi segni: {characters}. Nel PDF mancheranno, ma restano online e nei file Word e di testo.",
      photoUnavailable: "Una foto non si è scaricata, quindi il libro non è stato creato. Controlla la connessione e riprova. Se succede ancora, carica di nuovo la foto nella sezione Foto.",
      bookPartsUnavailable: "Non è stato possibile leggere la dedica, la prefazione o le altre parti del libro, quindi il libro non è stato creato. Riprova.",
      noCoverPhotoWarning: 'È necessaria una foto di copertina per generare il PDF. Carica una foto e contrassegnala come copertina nella sezione Foto.',
      pdfDraftNotice: 'Questo è un PDF di bozza. Riflette lo stato attuale della biografia e ti permette di verificare il layout e il contenuto prima di inviarlo alla revisione.',
      draftIterationNone: 'Nessun PDF di bozza generato ancora. Esportando creerai la prima bozza.',
      pdfLayoutProofNotice: 'Questo PDF è una prova di impaginazione: serve a controllare layout e contenuto. Non viene salvato come bozza di revisione e non conta come giro.',
      draftIterationCurrent: 'Bozza {n} già generata. Esportando si creerà la bozza {next}.',
      draftIterationWarning: 'Hai già generato {n} bozze PDF. Valuta di inviare presto per la revisione.',
      draftLimitReached: 'Hai raggiunto il numero massimo di bozze PDF per questa biografia. Invia per revisione prima di generarne altre.',
      draftPhaseRequiredBeforeDraft:
        'Avvia la fase di revisione PDF dall\'editor (Avvia revisione PDF) prima di scaricare bozze con filigrana.',
      finalDraftConfirmTitle: 'Genera la Terza e Ultima Bozza',
      finalDraftConfirmDescription: 'Questa è la tua terza e ultima bozza. Non sarà possibile generare ulteriori bozze dopo questa esportazione. Assicurati che la tua biografia sia pronta prima di procedere.',
      draftAiReviewTitle: 'Controllo finale prima della stampa',
      draftAiQuality: 'Qualità: {n}/5',
      draftAiUnavailable: 'Controllo finale non disponibile. Puoi comunque approvare il PDF; lo screening di conformità resta a parte.',
      draftAiSeverity3Block: 'Solo avvisi: non bloccano l’approvazione. A decidere la pubblicazione è lo screening di conformità.',
      draftAiStrengths: 'Punti di forza',
      draftAiSuggestions: 'Suggerimenti',
      draftAiSuggestionNarrative: 'Narrativa',
      draftAiSuggestionCompleteness: 'Completezza',
      draftAiSuggestionClarity: 'Chiarezza',
      draftAiSuggestionStyle: 'Stile',
      draftAiFeedbackUnavailable: 'Il controllo finale non è riuscito per questo export.',
      draftRecordUnavailable: 'Non è stato possibile registrare questa bozza. Riprova a scaricarla.',
      preprintCheckHint: 'Quando hai finito di lavorare, chiedi un unico controllo di qualità su tutto il testo. Non blocca l’approvazione.',
      preprintCheckAction: 'Controllo finale prima della stampa',
      preprintCheckRunning: 'Controllo in corso…',
      preprintCheckWaiting: 'Il controllo è in corso, tieni aperta questa finestra.',
      preprintAlreadyChecked: 'Questa versione del testo è già stata controllata.',
      preprintLimitExhausted: 'Hai raggiunto il limite di controlli finali per questa biografia negli ultimi 30 giorni.',
      preprintPartOf: 'parte {n} di {m}',
    },
    sectionTitles: {
      childhood: 'Infanzia e Primi Anni',
      family: 'Origini Familiari',
      education: 'Istruzione',
      career: 'Carriera e Lavoro',
      'life-events': 'Eventi Importanti della Vita',
      relationships: 'Relazioni e Amore',
      challenges: 'Sfide e Lezioni Apprese',
      passions: 'Passioni e Hobby',
      legacy: 'Eredit\u00e0 e Pensieri Finali',
      freeflow: 'Testo a flusso libero',
      title_and_names: 'Titolo e nomi',
      final_version: 'Versione finale',
      dedication: 'Dedica',
      epigraph: 'Epigrafe',
      preface: 'Prefazione',
      epilogue: 'Epilogo',
      acknowledgements: 'Ringraziamenti',
      specific_credits: 'Crediti specifici',
      photo_captions: 'Didascalie',
      life_events: 'Eventi di vita',
      relations: 'Relazioni',
    },
    sections: {
      earlyYears: 'Primi Anni',
      family: 'Origini Familiari',
      education: 'Istruzione',
      career: 'Carriera',
      relationships: 'Relazioni',
      achievements: 'Traguardi',
      challenges: 'Sfide',
      hobbies: 'Hobby e Interessi',
      legacy: 'Eredit\u00e0',
      noContent: 'Questa sezione \u00e8 vuota',
      noContentHint: 'Inizia a scrivere o usa i suggerimenti AI per aiutarti',
      startWriting: 'Inizia a scrivere la tua storia qui...',
    },
    ai: {
      suggestions: 'Suggerimenti',
      improve: 'Migliora il Testo',
      expand: 'Espandi Contenuto',
      grammar: 'Controlla Grammatica',
      guidedPrompt: 'Ottieni Spunti di Scrittura',
      generating: 'Generazione...',
      noSuggestions: 'Seleziona una sezione per ottenere suggerimenti AI',
    },
    editor: {
      authorCheck: {
        show: 'Mostra',
        hide: 'Nascondi',
        title: 'Alcuni punti da guardare prima di pubblicare',
        intro: 'Il controllo automatico ha qualche dubbio lieve, quindi la biografia non è ancora pubblicata. Puoi correggere questi punti e inviarla di nuovo, oppure chiedere che una persona la legga così com’è.',
        photo: 'Foto',
        cover: 'Foto di copertina',
        resend: 'Invia di nuovo',
        ask: 'Chiedi una revisione',
        asked: 'Richiesta inviata. Una persona leggerà la biografia e ti avviseremo.',
        textChanged: 'La biografia è cambiata dopo l’ultimo controllo. Inviala di nuovo.',
      },
      checkGrammar: 'Controlla Grammatica',
      needHelp: 'Serve aiuto?',
      summarize: 'Riassumi',
      aiOn: 'AI Attiva',
      aiOff: 'AI Disattiva',
      chars: 'caratteri',
      startWritingAbout: 'Inizia a scrivere su',
      markAsTodo: 'Segna come da fare',
      grammarStyle: 'Grammatica e Stile',
      analyzingWithAi: 'Analisi con AI...',
      lookingGood: 'Tutto bene!',
      noGrammarIssues: 'Nessun problema di grammatica o stile trovato.',
      suggestionsFound: 'suggerimento/i trovato/i',
      original: 'Originale',
      suggestion: 'Suggerimento',
      accept: 'Accetta',
      reject: 'Rifiuta',
      applied: 'Applicato',
      dismissed: 'Ignorato',
      unsaved: 'Non salvato',
      saveFailed: 'Salvataggio fallito',
      todoItems: 'Cose da Fare',
      signInForAi: 'Devi aver effettuato l\'accesso per usare le funzionalit\u00e0 AI. Ricarica la pagina.',
      failedGrammar: 'Impossibile controllare la grammatica',
      grammarUnavailableForLanguage: 'Il controllo grammaticale non è disponibile per questa lingua',
      selectParagraphForGrammar: 'Seleziona con il mouse o con la tastiera il brano che vuoi controllare, poi premi di nuovo Controlla Grammatica. Alla IA arriva solo il testo selezionato: il resto di ciò che hai scritto non viene analizzato.',
      grammarSelectionTitle: 'Seleziona il testo da controllare',
      grammarSelectionTooLong: 'Hai selezionato {count} caratteri, il controllo ne accetta al massimo {max}. Seleziona un brano più corto, per esempio un paragrafo, e riprova. Non è stato inviato niente alla IA.',
      grammarSelectionGotIt: 'Ho capito',
      grammarApplyFailed: 'Non riesco ad applicare questa correzione: il testo è cambiato o il brano non è più selezionato. Selezionalo di nuovo e ricontrolla, oppure modifica a mano.',
      editorMode: 'Modalità Editor',
      conversationMode: 'Modalità Conversazione',
      publishedChapterNotice: 'Questo capitolo è pubblicato e non può essere modificato.',
      freeFlowTab: 'Un foglio',
      sectionsTab: 'Capitoli',
      chaptersEmpty: 'I capitoli compaiono qui quando segni un titolo di capitolo.',
      addChapter: 'Aggiungi un capitolo',
      newChapterTitle: 'Capitolo',
      tools: 'Strumenti',
      freeFlowReadOnly: 'Il foglio (sola lettura)',
      importFreeFlowHint: 'Incolla o carica il testo così com’è. I titoli diventano capitoli, sul foglio unico. Non viene diviso in sezioni di vita fisse.',
      importSaveTo: 'Salva in',
      importDestinationFreeFlow: 'Il foglio',
      importFieldNotEmpty: 'Questo campo contiene già del testo. Cosa vuoi fare?',
      importReplace: 'Sostituisci',
      importAddAtEnd: 'Aggiungi in fondo',
      exportModeFreeFlow: 'Esce tutto il foglio.',
      exportModeSections: 'Esce tutto il foglio.',
      bookStructureTitle: 'Struttura del libro',
      bookStructureAuthorCopyrightPage:
        'Includi una breve pagina crediti autore prima del frontespizio (PDF). Il testo legale completo resta sulla quarta copertina.',
      bookStructureAuthorCopyrightPageShort: 'Pagina del copyright dell\'autore',
      bookStructureFrontMatter: 'Pagine d\'apertura',
      bookStructureBackMatter: 'Pagine di chiusura',
      bookStructureDedication: 'Dedica',
      bookStructureEpigraph: 'Epigrafe',
      bookStructureEpigraphQuote: 'Citazione',
      bookStructureEpigraphSource: 'Attribuzione',
      bookStructurePreface: 'Prefazione / Incipit',
      bookStructureEpilogue: 'Epilogo',
      bookStructureAcknowledgements: 'Ringraziamenti',
      bookStructureCredits: 'Crediti specifici',
      bookStructureDedicationPlaceholder: 'Es. «A mia madre»',
      bookStructureEpigraphQuotePlaceholder: 'Testo della citazione…',
      bookStructureEpigraphSourcePlaceholder: 'Autore, fonte…',
      bookStructurePrefacePlaceholder: 'Scrivi la prefazione…',
      bookStructureEpiloguePlaceholder: 'Scrivi l\'epilogo…',
      bookStructureAcknowledgementsPlaceholder: 'Scrivi i ringraziamenti…',
      bookStructureCreditPlaceholder: 'Crediti specifici…',
      importNoticeSectionsMode: 'Il testo va sul foglio unico. Se c’è già del testo, ti viene chiesto se sostituirlo o aggiungerlo in fondo.',
      importNoticeFreeflowMode: 'Il testo entra nella biografia così com\'è, con grassetto, corsivo e virgolette. I titoli diventano capitoli nella barra laterale.',
      importConflictQuestion: 'C\'è già un testo. Lo sostituisco o lo aggiungo in fondo?',
      notSavedYet: 'Non è ancora salvato: riproviamo da soli. Tieni aperta questa finestra.',
      importFreeFlowReplace: 'Sostituisci',
      importFreeFlowAppend: 'Aggiungi in fondo',
      bookStructureMainText: 'Testo principale',
      bookStructureImportText: 'Importa testo',
      bookStructureImportTitle: 'Importa testo principale',
      bookStructureImportDescription: 'Incolla il tuo testo o carica un file .txt. Questo sostituirà il contenuto principale attuale.',
      bookStructureImportPaste: 'Incolla testo',
      bookStructureImportPastePlaceholder: 'Incolla il tuo testo qui…',
      bookStructureImportOrFile: 'oppure carica un file',
      bookStructureImportSelectFile: 'Seleziona file .txt',
      bookStructureImportConfirm: 'Importa',
      bookStructureImportReplaceWarning: 'Il testo principale contiene già dei contenuti. L\'importazione li sostituirà. Sei sicuro?',
      bookStructureImportReplace: 'Sì, sostituisci',
      bookStructureImportCancel: 'Annulla',
      noChaptersWarning: 'Non ci sono ancora titoli di capitolo. Il libro resta un pezzo solo. Un titolo si può segnare dopo.',
      revisionRequired: 'Revisione richiesta. Il revisore ha segnalato quanto segue:',
      screeningTextChanged: 'Il testo è cambiato mentre veniva controllato, quindi non è stato pubblicato. Lo esaminerà il gruppo di revisione.',
      screeningTooLong: 'Lo screening automatico non ha coperto tutto il testo, quindi lo esaminerà una persona prima della pubblicazione.',
      loadTextLostReadOnly:
        'Il testo salvato non coincide con quello che l\'editor ha ricostruito. Non si è perso niente. Ricarica la pagina; se succede di nuovo, scrivi all\'assistenza.',
      textLockedForStatus: 'Il testo non si può modificare mentre la biografia è in questo stato.',
      reopenForNewChapter: 'Riapri per scrivere un nuovo capitolo',
      reopenDialogTitle: 'Riaprire la biografia?',
      reopenDialogBody: 'Mentre scrivi il nuovo capitolo la biografia non è pubblicata: sparisce dal catalogo e dalla sua pagina pubblica finché la nuova versione non supera il controllo e viene pubblicata di nuovo.',
      reopenConfirm: 'Riapri',
      reopenCancel: 'Lascia pubblicata',
      reopenDone: 'La biografia è di nuovo aperta alla modifica.',
      reopenCooldownToast: 'Il nuovo capitolo si potrà scrivere solo dopo il periodo di attesa.',
      revisionFlaggedPassages: 'Passaggi segnalati',
      revisionReviewerNote: 'Nota del revisore',
      revisionDismiss: 'Chiudi',
      publicationStartPdfButton: 'Avvia revisione PDF',
      publicationPdfDraftHint:
        'Scarica fino a tre PDF con filigrana da Esporta, poi approva la versione finale per avviare lo screening automatico.',
      publicationApproveFinalButton: 'Approva PDF finale e avvia screening',
      publicationExportPdf: 'Esporta PDF',
      publicationLegacySubmitHint:
        'Per il percorso completo pronto per la stampa (bozze PDF → screening automatico), prepara prima la versione finale con il passaggio 1 qui sopra: poi compare «Avvia revisione PDF». Puoi ancora inviare da qui per un controllo più rapido senza fase PDF.',
      reviewPublication: {
        menuItem: 'Revisione e Pubblicazione',
        title: 'Revisione e Pubblicazione',
        description:
          'Completa il percorso di revisione e pubblica la biografia con export PDF pronto per la stampa.',
        incompleteMessage:
          'Il foglio è ancora vuoto. Scrivi o importa la biografia prima della revisione e della pubblicazione.',
        freeflowEmptyHint:
          'Aggiungi il testo della biografia nell\'editor prima di avviare revisione e pubblicazione.',
        statusUnderReview: 'In revisione',
        statusLockedPendingScreening: 'Screening in corso',
        underReviewHint:
          'La biografia è in revisione. Torna qui al termine per continuare con l\'export PDF.',
        lockedPendingScreeningHint:
          'Il PDF finale è stato approvato e lo screening automatico è in corso. Riceverai una notifica al termine.',
        screeningPendingHint:
          "L'analisi è in corso. Puoi chiudere questa pagina: ti scriviamo noi appena è pronta. Se dopo venti minuti non hai notizie, riapri la pagina: potrai ripetere l'analisi.",
        revisionFlaggedHint:
          'Alcuni passaggi sono stati segnalati. Modifica le sezioni evidenziate nell\'editor, poi reinvia per lo screening quando sei pronto.',
        stepChapterOrderTitle: 'Prepara la versione finale',
        stepChapterOrderDesc:
          'Riunisci i capitoli in ordine cronologico nella versione finale che rivedrai in PDF.',
        stepChapterOrderButton: 'Prepara la versione finale',
        stepFreeflowPrepareTitle: 'Prepara il testo finale per il PDF',
        stepFreeflowPrepareDesc:
          'Salva il testo del foglio come versione finale, così puoi avviare le bozze PDF con filigrana.',
        stepFreeflowPrepareButton: 'Prepara testo finale',
        stepSubmitTitle: 'Invio rapido (legacy)',
        stepSubmitDesc:
          'Salta la fase bozza PDF e invia direttamente allo screening automatico. Per PDF pronti per la stampa, usa prima i passaggi sopra.',
        stepSubmitButton: 'Invia per la revisione',
        stepPdfDraftTitle: 'Avvia revisione PDF',
        stepPdfDraftDesc:
          'Genera bozze PDF con filigrana, verifica impaginazione e copertina, poi approva la versione finale.',
        stepPdfDraftButton: 'Avvia revisione PDF',
        stepExportTitle: 'Esporta bozza PDF',
        stepExportDesc: 'Scarica e anteprima la bozza PDF con filigrana prima dell\'approvazione finale.',
        stepExportButton: 'Apri export',
        stepApproveTitle: 'Approva PDF finale',
        stepApproveDesc: 'Conferma che il PDF è pronto ed esegui lo screening automatico dei contenuti.',
        stepApproveButton: 'Approva ed esegui screening',
        approveDisabledHint:
          'Esporta almeno una bozza PDF con filigrana prima di approvare. Apri Export per generare la prima bozza.',
        approveAiPendingHint:
          'Attendi il termine della revisione IA della bozza dopo l\'export, oppure esporta una nuova bozza se necessario.',
        backToWriting: 'Torna alla scrittura',
        backToWritingDone: 'La biografia è di nuovo in bozza. La revisione del PDF ripartirà dall’inizio.',
        textChanged: 'Il testo è cambiato mentre il PDF era in preparazione, quindi non è stato approvato. Controllalo e approva di nuovo.',
        finalPdfFailed: 'Non è stato possibile creare il PDF definitivo. Riprova.',
        approveAiSuggestionsHint:
          'L\'IA ha suggerito miglioramenti in Export. Puoi comunque approvare se sei soddisfatto di questa bozza.',
        severity3BlockHint:
          'Questa bozza contiene problemi critici segnalati dall\'IA. Rivedi il feedback ed esporta una nuova bozza prima di approvare.',
        publishedTitle: 'Pubblicata',
        publishedDesc: 'La biografia ha superato lo screening. Puoi esportare il PDF finale in qualsiasi momento.',
        draftProgress: 'Bozze generate: {count}',
      },
    },
    formatting: {
      bold: 'Grassetto',
      italic: 'Corsivo',
      underline: 'Sottolineato',
      strikethrough: 'Barrato',
      superscript: 'Apice',
      subscript: 'Pedice',
      alignLeft: 'Allinea Sinistra',
      alignCenter: 'Allinea Centro',
      alignRight: 'Allinea Destra',
      alignJustify: 'Giustificato',
      heading1: 'Titolo 1',
      chapterTitle: 'Titolo di capitolo',
      heading2: 'Titolo 2',
      heading3: 'Titolo 3',
      paragraph: 'Paragrafo Normale',
      bulletList: 'Elenco Puntato',
      numberedList: 'Elenco Numerato',
      increaseIndent: 'Aumenta Rientro',
      decreaseIndent: 'Riduci Rientro',
      quote: 'Citazione',
      horizontalRule: 'Linea Separatrice',
      separator: 'Separatore',
      clearFormatting: 'Rimuovi Formattazione',
      menu: 'Stile',
      styleBold: 'Grassetto',
      styleItalic: 'Corsivo',
      styleTitle: 'Titolo',
      styleBullet: 'Elenco •',
      styleNumber: 'Elenco #',
      styleQuote: 'Citazione',
    },
    conversation: {
      finishSection: 'Ho finito con questa sezione',
      send: 'Invia',
      draftGenerated: 'Bozza generata con successo!',
      switchToEditorToRefine: 'Passa alla Modalità Editor per perfezionare il testo.',
    },
    status: {
      biographyCompleted: 'Biografia Completata',
      markedComplete: 'Questa biografia \u00e8 contrassegnata come completa',
      draftBiography: 'Biografia in Bozza',
      markCompleteWhenFinished: 'Contrassegna come completa quando hai finito',
      markComplete: 'Segna come Completa',
      markIncomplete: 'Riapri per modificare',
      sectionCompletedHint: 'Questa sezione è segnata come completa. Clicca «Riapri per modificare» per modificarla di nuovo.',
      markAsDraft: 'Segna come Bozza',
      updating: 'Aggiornamento...',
      confirmCompleteTitle: 'Contrassegnare la Biografia come Completa?',
      confirmCompleteMessage: 'Sei sicuro di voler contrassegnare questa biografia come completa? Una volta completata, dovresti condividerla con almeno un familiare o esecutore per garantirne la conservazione.',
    },
    voice: {
      startRecording: 'Inizia Registrazione',
      stopRecording: 'Ferma Registrazione',
      recording: 'Registrazione...',
      transcribing: 'Trascrizione...',
      notSupported: 'Registrazione vocale non supportata in questo browser. Usa Chrome, Edge o Safari.',
      permissionDenied: 'Accesso al microfono negato. Abilita i permessi del microfono nelle impostazioni del browser e ricarica la pagina.',
      record: 'Registra',
      clearTranscript: 'Cancella trascrizione',
      microphoneDenied: 'Accesso al microfono negato.',
      noSpeechDetected: 'Nessun parlato rilevato. Riprova.',
      voiceNetworkError: 'Errore di rete. Controlla la connessione.',
      voiceServiceUnavailable: 'Servizio vocale non disponibile.',
      microphoneNotFound: 'Nessun microfono trovato.',
      voiceUnknownError: 'Errore di riconoscimento vocale. Riprova.',
      voiceNotSupported: 'L\'input vocale non è supportato in questo browser. Prova Chrome o Edge.',
    },
    share: {
      publicLink: 'Link Pubblico',
      copyLink: 'Copia Link',
      linkCopied: 'Link Copiato',
      generateLink: 'Genera Link di Condivisione',
      generating: 'Generazione...',
      shareDescription: 'Genera un link condivisibile per questa biografia',
      publicViewDescription: 'Chiunque con questo link pu\u00f2 visualizzare la biografia',
      familyViewDescription: 'Condividi questo link con i familiari',
      copied: 'Copiato',
      copy: 'Copia',
      visibilityDialogSubtitle: 'Scegli chi può leggere questa biografia. Di default è privata.',
      privateModeDescription:
        'Solo tu puoi leggere questa biografia mentre scrivi e nel tuo archivio personale. Non compare mai nel catalogo pubblico né tramite link condivisi.',
      familyModeDescription:
        'Chiunque possieda il link qui sotto può leggere la biografia, senza bisogno di avere un account o effettuare l’accesso. Non compare nel catalogo pubblico.',
      publicModeDescription:
        'Una volta pubblicata, la biografia compare nel catalogo pubblico ed è leggibile da chiunque secondo la licenza aperta che scegli.',
      defaultBadge: 'Predefinita',
    },
    view: {
      accessDenied: 'Accesso Negato',
      notAvailable: 'Questa biografia non \u00e8 disponibile per la visualizzazione.',
      returnHome: 'Torna alla Home',
      downloadPdf: 'Scarica PDF',
      downloadRtf: 'Scarica RTF',
      downloadTxt: 'Scarica TXT',
      downloadDocx: 'Scarica DOCX',
      by: 'Di',
      writtenBy: 'Scritto da',
      preservingStories: 'Perché ogni vita merita di essere ricordata',
      tokenMissing: 'Token di accesso mancante',
      notFoundOrDenied: 'Biografia non trovata o accesso negato',
      biographyPrivate: 'Questa biografia \u00e8 privata',
      archivedBanner: 'Questa biografia \u00e8 stata archiviata.',
      provisionalMark: 'Nei primi 30 giorni',
      pioneerNote: 'Questa è tra le prime 10.000 biografie ospitate con Biography Library',
      publishedOn: 'Pubblicato',
      reportButton: 'Segnala',
      reportModalTitle: 'Segnala questa biografia',
      reportModalSubtitle: 'Aiutaci a mantenere la libreria sicura e accurata.',
      reportTypeLabel: 'Motivo della segnalazione',
      reportTypePlaceholder: 'Seleziona un motivo...',
      reportDescriptionLabel: 'Dettagli aggiuntivi (opzionale)',
      reportDescriptionPlaceholder: 'Fornisci ulteriori informazioni...',
      reportSubmit: 'Invia segnalazione',
      reportSubmitting: 'Invio in corso...',
      reportSuccess: 'Segnalazione ricevuta. Il nostro team la esaminer\u00e0.',
      reportError: 'Si \u00e8 verificato un errore. Riprova.',
      reportTypeLevel1: 'Contenuto dannoso o illegale',
      reportTypeLevel2: 'Incitamento all\u2019odio o molestie',
      reportTypeLivingPerson: 'Questa persona \u00e8 viva',
      reportTypeRightToOblivion: 'Rimuovi i miei dati personali',
      reportTypeImpersonation: 'Falsa identit\u00e0',
      reportTypeCopyright: 'Violazione del copyright',
      reportTypeOther: 'Altro',
      reportTypeIllegalContent: 'Contenuto illegale',
      reportTypeSensitivePersonalData: 'Dati personali sensibili',
      reportTypeDefamation: 'Diffamazione',
      reportRateLimited: 'Troppe segnalazioni. Attendi un’ora e riprova.',
      writtenIn: 'Scritta in {language}',
      contentRightsNoticeAriaLabel: 'Avviso copyright e uso IA',
      contentRightsNoticeParagraph1:
        'Il testo di questa biografia è proprietà esclusiva dell\'autore, che mantiene ogni diritto di agire contro qualsiasi uso non autorizzato, incluso l\'uso per addestramento di sistemi di IA.',
      contentRightsNoticeParagraph2:
        'Biography Library vieta l\'uso dei contenuti ospitati sui propri server per text mining, addestramento IA o machine learning, ai sensi della Legge svizzera sul diritto d\'autore (LDA) e del diritto esclusivo d\'uso dell\'autore previsto dal diritto svizzero.',
      pdfOriginalLanguage: 'PDF, TXT e DOCX disponibili solo nella lingua originale ({language})',
      downloadsUnavailable:
        'I download Word e testo semplice non sono disponibili per questa biografia. Puoi comunque usare il pulsante PDF sopra.',
      languageNameEn: 'inglese',
      languageNameIt: 'italiano',
      languageNameFr: 'francese',
      languageNameDe: 'tedesco',
      galleryPhotos: 'Foto',
      galleryLightboxTitle: 'Galleria foto',
      galleryLightboxPrevious: 'Foto precedente',
      galleryLightboxNext: 'Foto successiva',
      galleryPhotoCounter: 'Foto {current} di {total}',
      galleryOpenPhoto: 'Apri foto: {caption}',
      readIn: 'Leggi in',
      originalEdition: 'originale',
    },
    footer: {
      supportUs: 'Sostienici',
      hostedInSwitzerland: 'Biography Library - Ospitato in Svizzera',
      termsOfService: 'T&C',
      privacyPolicy: 'Privacy',
      cookiePolicy: 'Cookie',
      credits: 'Crediti',
      umIdentifier: 'Identificativo UM',
    },
    helpDialog: {
      title: 'Aiuto',
      description: 'Chiedi a Echo, oppure scarica il manuale della piattaforma da leggere offline o da caricare in qualsiasi assistente AI.',
      askEcho: 'Chiedi a Echo',
      requestAccess: 'Richiedi accesso',
      downloadManual: 'Scarica il manuale',
      downloadHint: 'File Markdown. Puoi aprirlo sul computer o caricarlo in qualsiasi assistente AI.',
      downloadEn: 'Scarica il manuale in inglese',
      englishFallback: 'inglese',
      manualVersion: 'Versione {version} — {date}',
      openAria: 'Apri Aiuto',
    },
    trustedDevices: {
      title: 'Dispositivi collegati',
      stay: 'Resta collegato su questo dispositivo',
      stayDescription: 'Senza password per 12 mesi, rinnovati a ogni uso. Solo su un dispositivo personale.',
      iphoneHint: 'Su iPhone e iPad aggiungi prima l’app alla schermata Home, poi accedi da lì.',
      unknown: 'Dispositivo',
      lastUsed: 'Ultimo uso: {date}',
      disconnect: 'Scollega',
      disconnected: 'Dispositivo scollegato. Può restare aperto ancora per un’ora al massimo.',
      signOutEverywhere: 'Esci da tutti i dispositivi',
      signOutEverywhereDescription: 'Utile se hai perso un telefono. Per rientrare servirà la password.',
      failed: 'Non è riuscito. Controlla la connessione e riprova.',
      staffNotAllowed: 'Non disponibile per gli account dello staff.',
    },
    audioImport: {
      button: 'Scegli una registrazione audio',
      tellButton: 'Uso una registrazione che ho già',
      hint: 'Messaggi vocali e registrazioni del telefono, fino a 2 ore. Diventano un testo che rileggi prima di tenerlo.',
      privacy: 'La registrazione viene convertita sul nostro server e trasformata in testo da Infomaniak, in Svizzera. Non conserviamo l’audio.',
      title: 'Trasformo la tua registrazione in testo',
      keepOpen: 'Per una registrazione lunga serve qualche minuto. Tieni aperta questa pagina.',
      sending: 'Invio la registrazione: {percent}%',
      preparing: 'Preparo la registrazione…',
      writing: 'Scrivo le parole…',
      writingPart: 'Scrivo le parole: parte {n} di {total}',
      oneAtATime: 'Scegli una registrazione alla volta.',
      errors: {
        not_audio: 'Non riesco ad aprire questo file. Scegli una registrazione audio, per esempio M4A, MP3 o WAV.',
        too_long: 'Questa registrazione dura più di 2 ore. Dividila e importa un pezzo alla volta.',
        too_big: 'Questo file è troppo grande: il limite è 300 MB.',
        busy: 'In questo momento si stanno preparando troppe registrazioni. Riprova tra qualche minuto.',
        network: 'La connessione è caduta prima che la registrazione arrivasse. Controllala e scegli di nuovo il file.',
        unauthorized: 'La sessione è scaduta. Accedi di nuovo e scegli ancora il file.',
        ai_off: 'Per trasformare una registrazione in testo, accendi le funzioni di intelligenza artificiale nelle Impostazioni.',
        failed: 'Non sono riuscito a preparare la registrazione. Sceglila di nuovo.',
      },
    },
    tell: {
      modeSimple: 'Racconta',
      modeSimpleDetail: 'Modalità semplificata',
      modeExpert: 'Scrivi e racconta',
      modeExpertDetail: 'Modalità esperto',
      modeTitle: 'Modalità',
      switchToExpert: 'Passa a «Scrivi e racconta»',
      backHome: 'Torna alla Home',
      back: 'Indietro',
      locked: 'Ora questa storia non si può modificare. Chi ti aiuta può controllarla in «Scrivi e racconta».',
      aiOff: 'Per usare la voce, accendi le funzioni IA nelle Impostazioni.',
      loadFailed: 'Non riesco ad aprire i tuoi racconti. Forse manca la connessione.',
      saveFailed: 'Non è stato salvato. Controlla la connessione e riprova: le tue parole sono ancora qui.',
      firstTitle: 'Cominciamo dalla tua infanzia?',
      firstDetail: 'Ti faccio una domanda alla volta. Tu rispondi a voce, e io scrivo le tue parole.',
      memorialFirstTitle: 'Cominciamo dalla sua infanzia?',
      memorialFirstDetail: 'Ti faccio una domanda alla volta. Racconta a voce quello che sai o ricordi, e io scrivo le tue parole. Se una cosa non la sai, scegli un’altra domanda.',
      resumeTitle: 'L’ultima volta mi parlavi di: {theme}',
      resumeDetail: 'Riprendiamo da lì?',
      allDone: 'Hai risposto a tutte le domande.',
      allDoneDetail: 'Grazie. Puoi rileggere i tuoi racconti quando vuoi.',
      begin: 'Cominciamo',
      continue: 'Continuiamo',
      chooseTopic: 'Scegli un argomento',
      changeTopic: 'Cambia argomento',
      readStories: 'Rileggi la biografia',
      listen: 'Ascolta la domanda',
      tell: 'Racconta',
      anotherQuestion: 'Un’altra domanda',
      listening: 'Ti ascolto',
      paused: 'In pausa',
      takeYourTime: 'Parla con calma. La tua voce si salva su questo dispositivo.',
      almostOver: 'Siamo quasi a un’ora. Puoi finire e continuare con un nuovo racconto.',
      finished: 'Ho finito',
      pause: 'Pausa',
      resume: 'Riprendi',
      writing: 'Sto scrivendo le tue parole',
      writingDetail: 'Ci vuole un momento. Il racconto è al sicuro.',
      yourWords: 'Ecco le tue parole',
      keep: 'Va bene così',
      addMore: 'Aggiungo altro',
      tellAgain: 'Lo racconto di nuovo',
      redoTitle: 'Vuoi cancellare e ricominciare?',
      redoDetail: 'Le parole che vedi adesso andranno perse.',
      redoNo: 'No, tienile',
      redoYes: 'Sì, ricomincio',
      thanks: 'Grazie.',
      savedDetail: 'Il tuo racconto è nella biografia.',
      enoughToday: 'Per oggi basta',
      themeDone: 'Qui hai risposto a tutto.',
      themeDoneDetail: 'Le domande su «{theme}» sono finite. Scegliamo un altro argomento?',
      topicsTitle: 'Di che cosa parliamo?',
      progress: '{done} di {total}',
      otherChapter: 'Altri racconti',
      openingText: 'Inizio',
      readTitle: 'Che cosa vuoi rileggere?',
      wholeBook: 'Tutta la biografia',
      nextChapter: 'Capitolo successivo',
      readAloud: 'Leggi ad alta voce',
      stopReading: 'Ferma',
      change: 'Cambia',
      changeTitle: 'Che cosa vuoi fare?',
      fixError: 'Correggi un errore',
      fixAsk: 'Dimmi che cosa cambiare, anche più cose insieme. Per esempio: «Era Locarno, non Lugano». Oppure di’ la frase come deve essere.',
      fixMore: 'Correggo ancora',
      fixRemoved: 'Questa parte viene tolta.',
      readFailed: 'Non riesco a leggere ad alta voce. Controlla la connessione e riprova.',
      addToAsk: 'Aggiungi quello che vuoi.',
      retellAsk: 'Raccontalo di nuovo, a modo tuo.',
      fixWorking: 'Preparo la correzione',
      fixTitle: 'Cambio così?',
      fixBefore: 'Prima',
      fixAfter: 'Dopo',
      fixAgain: 'Lo dico di nuovo',
      fixLeave: 'Lascia com’era',
      fixNone: 'Non ho capito che cosa correggere.',
      fixFailed: 'La correzione non è riuscita. Riprova.',
      fixLimit: 'Le correzioni disponibili sono finite. Riprova domani.',
      fixTooLong: 'Questo testo è troppo lungo per correggerlo a voce. Chi ti aiuta può farlo in «Scrivi e racconta».',
      textChanged: 'Questo testo è cambiato nel frattempo. Torna indietro e riapri il capitolo.',
      textChangedDraft: 'Il testo è cambiato nel frattempo. Se scegli «Va bene così», le tue parole si aggiungono come nuovo racconto.',
      remove: 'Elimina questo racconto',
      removeConfirm: 'Vuoi eliminare questo racconto dalla biografia?',
      removeNo: 'No, tienilo',
      removeYes: 'Sì, elimina',
      textSize: 'Grandezza delle lettere',
      sizeLarge: 'Grande',
      sizeLarger: 'Più grande',
      sizeLargest: 'Grandissima',
      contrast: 'Contrasto più forte',
      done: 'Fatto',
    },
    acceptance: {
      title: 'Abbiamo aggiornato l’informativa sulla privacy e i Termini',
      intro: 'Per continuare, leggi che cosa cambia e accetta.',
      points: [
        'Una biografia mai pubblicata va conclusa entro 6 mesi. Per quelle che hai già, i 6 mesi partono da oggi.',
        'Alla scadenza scegli tu: pubblicarla per tutti, condividerla con chi ha il link oppure prendere altri 6 mesi, una sola volta. Se non scegli, va in pausa: puoi ancora leggerla e scaricarla. Non la condividiamo e non la cancelliamo mai al posto tuo.',
        'Se firmi un consenso scritto nelle Impostazioni, possiamo conservare alcuni brevi brani della tua voce. Senza la tua firma non conserviamo nulla.',
        'Spieghiamo meglio come teniamo le copie di sicurezza e quali dati riceviamo da chi sostiene l’associazione.',
      ],
      readPrivacy: 'Leggi l’informativa sulla privacy',
      readTerms: 'Leggi i Termini di servizio',
      accept: 'Accetto',
      failed: 'Non è stato possibile salvare la tua scelta. Riprova.',
      refuse: 'Se non accetti, puoi comunque leggere e scaricare la tua biografia, oppure eliminare l’account nelle Impostazioni.',
      settings: 'Apri le Impostazioni',
    },
    completion: {
      reminder: 'Hai tempo fino al {date} per concludere la tua biografia.',
      title: 'Hai tempo fino al {date} per concludere la tua biografia',
      body: 'Che cosa vuoi farne? Speriamo che tu la pubblichi: ogni vita merita di essere ricordata. La scelta è tua.',
      pausedTitle: 'La tua biografia è in pausa',
      pausedBody: 'I 6 mesi sono finiti. Nulla è andato perso e nulla è stato condiviso: puoi ancora leggerla e scaricarla. Per continuare, scegli che cosa farne. Speriamo che tu la pubblichi: ogni vita merita di essere ricordata.',
      publish: 'Pubblicarla per tutti',
      link: 'Condividerla solo con chi ha il link',
      extend: 'Prendere altri 6 mesi',
      help: 'Ti ha fermato una malattia o un lutto? Scrivi a support@biographylibrary.org: troveremo il tempo che ti serve.',
      extended: 'Fatto. Ora hai tempo fino al {date}.',
      failed: 'Non è stato possibile salvare la tua scelta. Riprova.',
      linkReady: 'Fatto. Solo chi ha questo link può leggere la tua biografia:',
      copy: 'Copia il link',
      copied: 'Link copiato',
      pausedNotice: 'Questa biografia è in pausa perché i 6 mesi sono finiti. Scegli nella Home come continuare.',
    },
    supportBanner: {
      label: 'Sostieni Biography Library',
      text: 'Grazie per aver affidato qui i tuoi ricordi. Scrivere è gratis e lo resterà: se puoi, aiutaci a salvare anche le storie degli altri.',
      button: 'Dona o diventa socio',
      close: 'Chiudi l’invito',
    },
    voiceClips: {
      title: 'La tua voce',
      intro: 'Se vuoi, possiamo conservare alcuni brevi brani della tua voce insieme alla tua storia. È facoltativo.',
      consentText: 'Autorizzo Biography Library a conservare fino a 5 brevi brani della mia voce, circa 3 minuti in tutto, presi dalle registrazioni che farò nell’app da adesso in poi. I brani vengono solo conservati: non sono pubblicati né usati per altro. Posso riascoltarli, eliminarli e ritirare questo consenso quando voglio.',
      sign: 'Firma: nome e cognome di chi parla',
      grant: 'Firma e autorizza',
      granted: 'Consenso firmato da {name} il {date}.',
      empty: 'Non c’è ancora nessun brano. Li prenderemo dalle tue prossime registrazioni.',
      clip: 'Brano {n}',
      remove: 'Elimina',
      revoke: 'Ritira il consenso ed elimina tutti i brani',
      revokeHint: 'I brani si cancellano subito e non si possono recuperare.',
      failed: 'Qualcosa non ha funzionato. Riprova.',
    },
    whatsNew: {
      title: 'Novità',
      older: 'Vedi le novità precedenti',
      close: 'Ho capito',
    },
    appVersion: {
      title: 'Versione dell’app',
      ready: 'È pronta una versione nuova.',
      update: 'Aggiorna',
      later: 'Più tardi',
      latest: 'Hai la versione più recente.',
      checking: 'Controllo in corso…',
      unknown: 'Ora non si può controllare: forse manca la connessione.',
    },
    supportPage: {
      title: 'Sostieni Biography Library',
      lead: 'Biography Library è un’associazione svizzera senza scopo di lucro. Vogliamo salvare la memoria di quante più persone possibile.',
      inPreparation: 'Questa pagina è in preparazione. Le donazioni e le iscrizioni online non sono ancora attive.',
      donateTitle: 'Fai una donazione',
      donateBody: 'Le donazioni aiutano a coprire le spese della piattaforma e della conservazione delle biografie.',
      memberTitle: 'Diventa socio o socia',
      memberBody: 'Chi si associa sostiene nel tempo l’associazione e la sua missione.',
      contact: 'Vuoi già darci una mano? Scrivici:',
    },
    supportUs: {
      meta: {
        title: 'Sostieni Biography Library',
        description: 'Associati da 49 franchi l\'anno o fai una donazione. Ci aiuti a mantenere gratuito l\'archivio che custodisce storie di vita.',
      },
      hero: {
        title: 'Aiutaci a custodire una storia in più',
        body: 'Raccontare la propria vita su Biography Library è gratis, e resterà gratis. Non c\'è pubblicità e non vendiamo dati. Per questo abbiamo bisogno di chi crede che ogni vita meriti di essere ricordata.',
        cost: 'Oggi, prima dell\'apertura al pubblico, tenere accesa la piattaforma costa circa 100 franchi al mese. Il costo crescerà insieme alle storie che custodisce.',
      },
      member: {
        title: 'Entra a far parte di Biography Library',
        intro: 'La quota vale dodici mesi e non si rinnova da sola: prima della scadenza ti scriviamo noi.',
        benefits: 'Ricevi il certificato di adesione, le notizie sul progetto e il rapporto annuale. Puoi partecipare all\'assemblea e prendere la parola, senza diritto di voto.',
      },
      standard: {
        title: 'Quota ordinaria',
        price: '49 franchi l\'anno',
        body: 'Ai costi di oggi copre circa metà mese di piattaforma.',
        button: 'Associati con TWINT',
      },
      founding: {
        title: 'Prima ora',
        price: '100 franchi, fino al 31 dicembre 2027',
        body: 'Per chi c\'è dall\'inizio. Ai costi di oggi copre circa un mese di piattaforma. Se vuoi, il tuo nome entra nell\'elenco pubblico dei soci della prima ora. Dal secondo anno la quota è di 49 franchi.',
        button: 'Associati con TWINT',
      },
      company: {
        title: 'Aziende',
        price: '500 franchi l\'anno',
        body: 'Il nome dell\'azienda compare fra i sostenitori, mai sulle biografie. Chi ci sostiene non accede ai dati e non influisce sui contenuti.',
        button: 'Scrivici',
        subject: 'La nostra azienda vuole sostenere Biography Library',
      },
      donation: {
        title: 'Oppure fai una donazione',
        body: 'Quanto vuoi, quando vuoi. Suggeriamo 20, 50 o 100 franchi, ma ogni importo aiuta. Con la donazione non diventi socio e non prendi alcun impegno.',
        button: 'Dona con TWINT',
      },
      bank: {
        title: 'Preferisci il bonifico?',
        body: 'Nella causale scrivi «Quota» oppure «Donazione», e il tuo nome. Se ti associ, mandaci anche nome, indirizzo ed email, così possiamo confermare l\'adesione.',
        recipient: 'Destinatario',
        iban: 'IBAN',
        bic: 'BIC, per i bonifici dall\'estero',
        copy: 'Copia l\'IBAN',
        copied: 'IBAN copiato',
        email: 'Invia i tuoi dati per l\'adesione',
        subject: 'Adesione a Biography Library',
      },
      faq: {
        title: 'Domande frequenti',
        items: [
          {
            q: 'Devo pagare per scrivere la mia storia?',
            a: 'No. Chi racconta la propria storia non paga, e nessuno ti chiederà denaro mentre scrivi.',
          },
          {
            q: 'Come usate il denaro?',
            a: 'Per la piattaforma, la sicurezza, la conservazione delle biografie e l\'aiuto a chi le racconta. Ogni anno pubblicheremo i conti e un rapporto di attività.',
          },
          {
            q: 'Posso dedurre il versamento dalle imposte?',
            a: 'Non ancora. Chiederemo al Cantone Ticino l\'esenzione fiscale per pubblica utilità. Quando la situazione cambierà, lo scriveremo qui.',
          },
          {
            q: 'Quando divento socio?',
            a: 'Quando il comitato conferma l\'adesione. Ti scriviamo noi. Se non potessimo accoglierla, ti restituiamo la quota.',
          },
        ],
      },
      other: {
        title: 'Puoi aiutarci anche senza denaro',
        body: 'Cerchiamo persone che accompagnino chi racconta, che rileggano testi nella propria lingua o che ci mettano in contatto con biblioteche, Comuni e case per anziani.',
        button: 'Diventa volontario',
      },
    },
    creditsPage: {
      orgHeading: 'Associazione',
      nameLabel: 'Denominazione',
      legalName: 'Associazione Biography Library',
      legalFormLabel: 'Forma giuridica',
      legalForm:
        'Associazione svizzera senza scopo di lucro, costituita ai sensi degli articoli 60 e seguenti del Codice civile svizzero.',
      seatLabel: 'Sede',
      seat: 'Lugano, Ticino, Svizzera',
      emailLabel: 'Email',
      websiteLabel: 'Sito web',
      codeLabel: 'Codice sorgente',
      licenseLabel: 'Licenza del software',
      lawLabel: 'Diritto applicabile',
      law: 'Diritto svizzero (Codice civile, Codice delle obbligazioni, nLPD, Codice penale).',
      courtsLabel: 'Foro competente',
      courts: 'Tribunali di Lugano, Ticino, Svizzera.',
      presidentLabel: 'Presidente',
      president: 'Claudio Brignole',
      uidLabel: 'Numero UID',
      uid: 'CHE-416.014.530',
      registerLabel: 'Registro di commercio',
      register: 'Cantone Ticino',
      zefixLabel: 'Scheda Zefix',
      umHeading: 'Anno della Memoria Universale',
    },
    umId: {
      label: 'Identificativo permanente',
      yearWord: 'Anno',
      exists: 'Questo identificativo esiste.',
      issuedOn: 'Emesso il {date}.',
      contentUnavailable: 'Il contenuto non è disponibile.',
      notFound: 'Questo identificativo non è mai stato emesso.',
      invalid: 'Questa stringa non è un identificativo UM valido.',
      unsupportedScript:
        'L\'export PDF non è ancora disponibile per questa scrittura. Usa l\'export di testo.',
      creditsTitle: 'Anno della Memoria Universale',
      creditsLead:
        'Biography Library conta gli anni dell\'archivio dal 2026 come Anno 0 della Memoria Universale (UM).',
      creditsBody:
        'L\'anno UM compare nelle date di pubblicazione, nei crediti, nel colophon PDF e nel piè di pagina del sito. Non si usa mai per le date di vita delle persone.',
      metadataCc0:
        'I metadati fattuali di ogni scheda (nome, date, luoghi, coordinate, identificativi e la struttura del modulo) sono dedicati al pubblico dominio sotto CC0, indipendentemente dalla licenza di contenuto scelta dall\'autore.',
    },
    permanence: {
      title: 'Chi era questa persona',
      titleSelf: 'I miei dati',
      why: 'Questi dati non sono burocrazia. Sono ciò che permetterà a qualcuno fra mille anni di capire chi era questa persona.',
      whySelf: 'Questi dati non sono burocrazia. Sono ciò che permetterà a qualcuno fra mille anni di capire chi sei.',
      nameAsWritten: 'Nome come scritto',
      nameAsWrittenSelf: 'Il mio nome come scritto',
      nameHint: 'Scrivi il nome come la persona lo scriveva o era conosciuta. Non riordinarlo.',
      nameHintSelf: 'Scrivi il tuo nome come lo scrivi. Non riordinarlo.',
      nameRequired: 'Il nome è obbligatorio.',
      romanized: 'Nome romanizzato (facoltativo)',
      romanizationSystem: 'Sistema di romanizzazione',
      romanizationSystemHint: 'es. Pinyin, Hepburn',
      birth: 'Nascita',
      death: 'Morte',
      datePrecision: 'Quanto è precisa la data?',
      dateUnknown: 'Non lo so',
      dateExactDay: 'Giorno esatto',
      dateMonthYear: 'Mese e anno (giorno sconosciuto)',
      dateYearOnly: 'Solo l\'anno',
      dateApprox: 'Intorno a quell\'anno',
      dateDecade: 'Quel decennio',
      year: 'Anno',
      month: 'Mese',
      day: 'Giorno',
      dateAsGiven: 'Come la conosci (facoltativo)',
      dateAsGivenHint: 'es. primavera 1948, circa 1893',
      place: 'Luogo',
      birthPlace: 'Luogo di nascita',
      deathPlace: 'Luogo di morte',
      placesTitle: 'Altri luoghi',
      placesHint: 'Il luogo di nascita è sopra. Aggiungi gli altri posti in cui ha vissuto.',
      placesHintSelf: 'Il luogo di nascita è sopra. Aggiungi gli altri posti in cui hai vissuto.',
      addPlace: 'Aggiungi un luogo',
      removePlace: 'Togli questo luogo',
      placePlaceholder: 'Inizia a digitare un luogo',
      placeHint: 'Scegli una località dall\'elenco. Non chiediamo mai un indirizzo né le coordinate.',
      clear: 'Cancella',
      howDoYouKnow: 'Come lo sai?',
      assertedSelf: 'La persona stessa',
      assertedFamily: 'Un familiare',
      assertedDocument: 'Un documento',
      assertedInstitution: 'Un\'istituzione',
      assertedUnknown: 'Non sono sicuro',
      sourceNote: 'Una nota breve (facoltativo)',
      sourceNoteHint: 'es. certificato di nascita in possesso della famiglia',
      confidence: 'Quanto sei sicuro?',
      confidenceCertain: 'Certo',
      confidenceProbable: 'Probabile',
      confidenceUncertain: 'Incerto',
      confidenceUnknown: 'Sconosciuto',
      save: 'Salva questi dati',
      saved: 'Dati salvati',
      loading: 'Caricamento…',
      relationsTitle: 'Persone legate a questa vita',
      relationsTitleSelf: 'Persone legate a me',
      relationsHint:
        'Scrivi la relazione con le tue parole. Il tipo breve è solo un indizio per l\'archivio.',
      addRelation: 'Aggiungi una persona',
      removeRelation: 'Rimuovi',
      relationKind: 'Tipo (indicativo)',
      relationLabel: 'Come chiami questa relazione',
      relationLabelHint: 'es. zio materno, sorella maggiore',
      relatedName: 'Il loro nome come scritto',
      relatedUmId: 'Il loro identificativo UM (facoltativo)',
      relationParent: 'Genitore',
      relationChild: 'Figlio/a',
      relationSibling: 'Fratello/sorella',
      relationSpouse: 'Coniuge',
      relationOther: 'Altro',
    },
    rightsChoice: {
      title: 'Chi può usare la tua storia',
      intro: 'La tua storia resta tua. Sempre. Qui scegli solo una cosa: che cosa possono farne gli altri.',
      scopeNote:
        'Questo vale solo se la tua storia è pubblica. Se l\'hai tenuta privata, o solo per la famiglia, nessun altro la vede.',
      optionByNcSaTitle: 'Scelta 1. Nessuno ci guadagna (consigliata)',
      optionByNcSaBody:
        'Gli altri possono leggerla. Possono copiarla e farla leggere ad altri. Devono sempre dire che è tua. Nessuno può usarla per fare soldi.',
      optionBySaTitle: 'Scelta 2. Aperta a tutti',
      optionBySaBody:
        'Gli altri possono leggerla. Possono copiarla e farla leggere ad altri. Devono sempre dire che è tua. Può usarla anche chi ci guadagna. Per esempio un giornale o un libro. Così la tua storia può arrivare anche su Wikipedia e nelle grandi biblioteche.',
      ifUnsure: 'Se non sai cosa scegliere, scegli la prima. È quella che protegge di più.',
      changeMind:
        'Puoi cambiare idea? Sì, ma in un senso solo. Dalla prima puoi passare alla seconda quando vuoi. Dalla seconda non si torna indietro, perché chi l\'ha già copiata può tenerla.',
      nameStays: 'In ogni caso, il tuo nome resta sulla tua storia. Sempre.',
      legalDetails: 'Vuoi i dettagli legali?',
      confirm: 'Conferma e rendi pubblica',
      cancel: 'Annulla',
      currentLicense: 'Licenza di questa storia pubblica',
      upgradeButton: 'Aprila a tutti',
      upgradeTitle: 'Aprire la storia a tutti?',
      upgradeBody:
        'Dalla prima puoi passare alla seconda quando vuoi. Dalla seconda non si torna indietro, perché chi l\'ha già copiata può tenerla.',
      upgradeConfirm: 'Sì, aprila a tutti',
    },
    welcome: {
      title: 'Benvenuto in Biography Library',
      subtitle: 'Seleziona la tua lingua preferita',
      selectLanguage: 'Seleziona Lingua',
      continue: 'Continua',
    },
    toast: {
      biographySaved: 'Biografia salvata con successo',
      biographyCreated: 'Biografia creata con successo',
      biographyDeleted: 'Biografia eliminata con successo',
      pdfExported: 'PDF esportato con successo',
      linkCopied: 'Link copiato negli appunti',
      error: 'Si \u00e8 verificato un errore',
      tooManyRequests: 'Troppi tentativi. Attendi un minuto e riprova.',
      requestFailed: 'Qualcosa \u00e8 andato storto. Riprova.',
    },
    coach: {
      greeting: 'Bentornato',
      goodMorning: 'Buongiorno',
      goodAfternoon: 'Buon pomeriggio',
      goodEvening: 'Buonasera',
      wordsWritten: 'parole scritte',
      inSections: 'in {count} sezioni',
      progressComplete: 'completato',
      lastActivity: 'Ultima attività',
      daysAgo: '{count} giorni fa',
      today: 'oggi',
      yesterday: 'ieri',
      readyWhenYouAre: 'Sono qui quando sei pronto per continuare',
      almostDone: 'Hai quasi finito con {section}! Vuoi completarla?',
      wantToFinish: 'Vuoi completarla?',
      readyToStart: 'Pronto per iniziare? Ti guiderò nella tua prima storia.',
      guideFirstStory: 'Ti guiderò nella tua prima storia.',
      conversationPending: 'Hai una sessione in corso. Vuoi continuare?',
      continueConversation: 'Continua',
      continueWriting: 'Continua dove avevi lasciato',
      startNewSection: 'Inizia nuova sezione',
      quickSession: 'Sessione veloce (5 min)',
      firstHundredWords: 'Prime 100 parole',
      firstSectionComplete: 'Prima sezione completata',
      biographyComplete: 'Biografia completa',
      dailyPrompt: 'Spunto del giorno',
      of: 'di',
      sections: 'sezioni',
      pendingReminders: 'Promemoria in Sospeso',
      viewAllReminders: 'Visualizza Tutti i Promemoria',
    },
    accessibility: {
      uiFontSize: 'Dimensione Testo UI',
      editorFontSize: 'Dimensione Testo Editor',
      small: 'S',
      normal: 'M',
      large: 'L',
      extraLarge: 'XL',
    },
    biographyType: {
      title: 'Crea una Nuova Biografia',
      subtitle: 'Scegli che tipo di biografia vuoi creare',
      autobiography: 'La mia autobiografia',
      autobiographyDescription: 'Scrivi la tua storia di vita. Condividi i tuoi ricordi, esperienze e la tua eredità. Ogni anno se vuoi puoi scrivere un nuovo capitolo.',
      autobiographyButton: 'Inizia la Mia Storia',
      mostPopular: 'Più popolare',
      deceased: 'Biografia di un famigliare scomparso',
      deceasedDescription: 'Ricorda una persona cara del tuo nucleo famigliare.',
      deceasedButton: 'Crea Memoriale',
      warningTitle: 'Importante: NON PUOI creare biografie di:',
      warningLine1: 'Persone viventi (tranne te stesso)',
      warningLine2: 'Minori (sotto i 18 anni)',
      warningLine3: 'Chiunque di cui non puoi provare il decesso',
      warningLine4: 'Le violazioni comporteranno la chiusura dell\'account.',
    },
    declaration: {
      stepIndicator: 'Passo 1 di 3: Dichiarazione e Consenso',
      title: 'Crea la Tua Autobiografia',
      subtitle: 'Prima di iniziare, conferma quanto segue:',
      checkbox1: 'Confermo di scrivere la mia autobiografia e che le informazioni che fornisco sulla mia identità (nome, cognome, data di nascita) sono veritiere.',
      checkbox1Helper: 'Sei legalmente responsabile dell\'accuratezza di queste informazioni.',
      checkbox2: 'Confermo di avere almeno 18 anni.',
      checkbox3: 'Ho letto e accetto i {terms} e la {privacy}.',
      checkbox3TermsLink: 'Termini di Servizio',
      checkbox3PrivacyLink: 'Informativa sulla Privacy',
      checkbox4: 'Comprendo di essere l\'unico responsabile dei contenuti che pubblico e di dover rispettare i diritti delle persone viventi che potrei menzionare.',
      checkbox4Helper: 'Non puoi includere dati sensibili su persone viventi senza il loro consenso.',
      infoTitle: 'Informazioni Importanti',
      canWriteTitle: 'Cosa puoi scrivere:',
      canWriteLine1: 'Le tue esperienze di vita e ricordi',
      canWriteLine2: 'Menzioni generali di familiari (solo nomi e relazioni)',
      canWriteLine3: 'Eventi storici a cui hai assistito',
      cannotWriteTitle: 'Cosa NON puoi scrivere senza consenso:',
      cannotWriteLine1: 'Dati sanitari sensibili su persone viventi',
      cannotWriteLine2: 'Orientamento sessuale di altri',
      cannotWriteLine3: 'Procedimenti legali/penali che coinvolgono altri',
      cannotWriteLine4: 'Informazioni finanziarie private di altri',
      acceptButton: 'Accetta e Continua',
    },
    deceasedDeclaration: {
      stepIndicator: 'Passo 1 di 3: Dichiarazione e Consenso',
      title: 'Crea una Biografia di una Persona Deceduta',
      subtitle: 'Prima di iniziare, conferma quanto segue:',
      reviewPeriodTitle: 'Pubblicazione e segnalazioni',
      reviewPeriodText:
        'Una volta pubblicata, la biografia memorial \u00e8 visibile secondo la visibilit\u00e0 che scegli (privata, solo link o pubblica). Chi la legge pu\u00f2 inviare una segnalazione; il team di moderazione la esamina e pu\u00f2 intervenire se necessario.',
      checkbox1: 'Dichiaro sotto la mia responsabilità civile e penale che la persona di cui sto scrivendo è deceduta.',
      checkbox1Helper: 'Le false dichiarazioni possono essere perseguite ai sensi del Codice Penale Svizzero Art. 179decies (frode d\'identità).',
      checkbox2: 'Confermo che le informazioni che pubblicherò sono veritiere o chiaramente indicate come mia interpretazione personale.',
      checkbox2Helper: 'Dichiarazioni false o diffamatorie possono comportare azioni legali da parte della famiglia del defunto.',
      checkbox3: 'Comprendo di dover rispettare i diritti delle persone viventi che potrei menzionare e di non poter includere dati sensibili su di loro senza consenso.',
      checkbox3Helper: 'Questo include dati sanitari, orientamento sessuale, procedimenti legali e informazioni finanziarie private.',
      checkbox4: 'Comprendo che Biography Library può richiedere la prova del decesso (certificato di morte o documentazione equivalente) se questa biografia viene segnalata.',
      checkbox4Helper: 'La mancata fornitura della prova comporterà la rimozione della biografia e la potenziale chiusura dell\'account.',
      checkbox5: 'Ho letto e accetto i {terms} e la {privacy}.',
      checkbox5TermsLink: 'Termini di Servizio',
      checkbox5PrivacyLink: 'Informativa sulla Privacy',
      perspectivesTitle: 'Prospettive Multiple',
      perspectivesText: 'Altri familiari o conoscenti possono creare biografie aggiuntive della stessa persona. Ogni biografia riflette la prospettiva dell\'autore e contribuisce a un quadro più completo. Se trovi un\'altra biografia di questa persona, puoi:',
      perspectivesBullet1: 'Collegare la tua biografia alla loro',
      perspectivesBullet2: 'Aggiungere commenti o ricordi',
      perspectivesBullet3: 'Contattare l\'altro autore per collaborare',
      legalWarningTitle: 'Avviso Legale: Diffamazione',
      legalWarningText: 'Anche se il defunto non ha diritti di protezione dei dati, fare dichiarazioni false o diffamatorie può comportare:',
      legalWarningBullet1: 'Cause civili da parte della famiglia per danni al loro onore',
      legalWarningBullet2: 'Persecuzione penale ai sensi della legge svizzera (Art. 173-177 CP)',
      legalWarningBullet3: 'Rimozione immediata della biografia e chiusura dell\'account',
      acceptButton: 'Accetta e Continua',
    },
    importDialog: {
      title: 'Importa testo nella sezione "{sectionName}"',
      titleFreeflow: 'Importa testo o audio',
      titleWithSection: 'Importa testo in {sectionName}',
      titleNoSection: 'Importa testo nella sezione',
      description: 'Carica un file o incolla il testo da importare',
      dragFile: 'Trascina un file qui o clicca per selezionare',
      dragFileHint: 'Formato supportato: .txt (max 5MB)',
      formats: 'Formati: .txt, .docx, .rtf (max 5 MB) e PDF con testo selezionabile (max 30 MB)',
      selectFile: 'Seleziona File',
      or: 'oppure',
      pasteLabel: 'Incolla il testo direttamente',
      pastePlaceholder: 'Incolla qui il testo da importare...',
      analyzeText: 'Analizza Testo',
      preview: 'Anteprima:',
      sectionsFound: 'Ho trovato {count} sezioni nel file. Vuoi importarle automaticamente?',
      autoImport: 'Ho trovato {count} sezioni',
      singleSectionNotice: 'Questo testo verrà importato solo in {sectionName}. Per importare multiple sezioni, usa marcatori nel file (## Titolo Sezione).',
      useMarkers: 'Per importare multiple sezioni, usa marcatori nel file (## Titolo Sezione).',
      replaceExisting: 'Sostituisci contenuto esistente',
      aiDetectPrompt: 'Lascia che l\'AI analizzi il testo e suggerisca automaticamente le sezioni appropriate',
      detectSections: 'Rileva Sezioni',
      back: 'Indietro',
      import: 'Importa',
      fileReadError: 'Errore nella lettura del file',
      pasteTextFirst: 'Incolla del testo prima di continuare',
      textAnalysisError: 'Errore nell\'analisi del testo',
      aiAuthRequired: 'Devi essere autenticato per usare l\'AI',
      aiNoSections: 'L\'AI non è riuscita a rilevare sezioni nel testo',
      aiDetectionError: 'Errore durante il rilevamento automatico delle sezioni',
      multiImportUnavailable: 'Importazione multipla sezioni non disponibile',
      loading: 'Caricamento...',
      fileTooLarge: 'File troppo grande. Dimensione massima: 5MB',
      pdfTooLarge: 'Il PDF è troppo grande. Dimensione massima: 30 MB',
      pdfPhoto: 'Questo PDF è una fotografia delle pagine: il testo non si può selezionare. Serve il file di Word, oppure un PDF in cui il testo si può copiare. La scrittura a mano e le scansioni non si leggono.',
      pdfOneAtATime: 'Importa un solo PDF per volta.',
      keepCoverQuestion: 'Vuoi tenere la copertina originale?',
      keepCoverYes: 'Sì, tienila',
      keepCoverNo: 'No, solo il testo',
      pdfInsidePhoto: 'Le pagine interne non hanno testo selezionabile. Se tieni la copertina, il racconto non entra nel foglio.',
      docUnsupported: 'Formato .doc non supportato. Converti in .docx o .txt',
      formatUnsupported: 'Formato non supportato. Usa .txt, .docx o .rtf',
      tooManyFiles: 'Troppi file. Massimo 10 per importazione',
      filesQueued: '{count} file pronti per l\'importazione',
      tablesFlattenedNotice:
        'Le tabelle non sono supportate e sono state trasformate in testo.',
      imagesIgnoredNotice:
        'Le immagini nel testo sono state ignorate: le foto si caricano dal sistema delle foto.',
    },
    importMapping: {
      title: 'Mappa i capitoli alle sezioni',
      description: 'Verifica come i capitoli importati verranno inseriti nelle sezioni della biografia. Modifica le assegnazioni o usa i suggerimenti AI.',
      suggestAi: 'Suggerisci con AI',
      aiError: 'Suggerimento AI non riuscito. Scegli una sezione manualmente.',
      sourceAi: 'Suggerito da AI',
      sourceTitle: 'Match titolo',
      sourceManual: 'Manuale',
      confidenceHigh: 'Alta confidenza',
      confidenceMedium: 'Media confidenza',
      confidenceLow: 'Bassa confidenza',
      skipBlock: 'Salta',
      confirmImport: 'Conferma importazione',
      reviewRequired: 'Alcuni blocchi hanno bassa confidenza. Rivedi le assegnazioni o usa l\'AI prima di importare.',
      untitledBlock: 'Blocco senza titolo',
    },
    notesAndTodos: {
      title: 'Note e Promemoria',
      recordAudio: 'Registra audio',
      importText: 'Importa testo o audio',
      exportText: 'Esporta PDF o testo',
      notesTab: 'Note',
      todosTab: 'Da Fare',
      addNotePlaceholder: 'Aggiungi una nota per questa sezione... (max 500 caratteri)',
      addNote: 'Aggiungi Nota',
      noNotes: 'Nessuna nota per questa sezione',
      editNote: 'Modifica',
      deleteNote: 'Elimina',
      cancel: 'Annulla',
      save: 'Salva',
      createdAt: 'alle',
      addTodoDescription: 'Descrizione promemoria...',
      priorityLow: 'Priorità Bassa',
      priorityMedium: 'Priorità Media',
      priorityHigh: 'Priorità Alta',
      dueDate: 'Scadenza',
      clearDueDate: 'Togli la scadenza',
      removeDueDate: 'Rimuovi data',
      addTodo: 'Aggiungi',
      filterAll: 'Tutti',
      filterPending: 'Da fare',
      filterCompleted: 'Completati',
      noTodos: 'Nessun promemoria',
      noCompletedTodos: 'Nessun promemoria completato',
      loadingNotes: 'Caricamento note...',
      noNotesYet: 'Nessuna nota ancora',
      noPendingItems: 'Nessun elemento in sospeso',
      editTodo: 'Modifica',
      deleteTodo: 'Elimina',
      confirmDelete: 'Conferma eliminazione',
      confirmDeleteNote: 'Eliminare questa nota? L\'azione non può essere annullata.',
      confirmDeleteTodo: 'Eliminare questo promemoria? L\'azione non può essere annullata.',
      sortBy: 'Ordina per',
      sortByDate: 'Data aggiunta',
      sortByPriority: 'Priorità',
      sortByDueDate: 'Scadenza',
      globalTitle: 'Note e Promemoria',
      notesAndTodosMenuItem: 'Note e Promemoria',
    },
    aiReview: {
      title: 'Revisione IA della Sezione',
      original: 'Originale:',
      suggestion: 'Suggerimento:',
      selected: 'Selezionato',
      select: 'Seleziona',
      ignore: 'Ignora',
      narrativeLabel: 'Narrativo',
      narrativeDesc: 'Stile narrativo con descrizioni vivide',
      formalLabel: 'Formale',
      formalDesc: 'Tono professionale e curato',
      intimateLabel: 'Intimo',
      intimateDesc: 'Caldo e personale, come una lettera',
      generating: 'Generazione...',
      generate: 'Genera',
      applying: 'Applicazione...',
      wordCount: 'Conteggio Parole',
      characterCount: 'Conteggio Caratteri',
      sentences: 'Frasi',
      paragraphs: 'Paragrafi',
      close: 'Chiudi',
    },
    deleteDialog: {
      deleteBiographyLink: 'Elimina biografia',
      deleteAccountLink: 'Elimina il mio account',
      bioModal1Title: 'Eliminare la Biografia?',
      bioModal1Message: 'Sei sicuro di voler eliminare questa biografia? Questa azione non può essere annullata.',
      bioModal2Title: 'Conferma Finale',
      bioModal2Message: 'Questa è la tua ultima opportunità. Una volta eliminata, questa biografia e tutto il suo contenuto saranno rimossi permanentemente dai nostri server. Non potremo recuperarli.',
      checkboxIrreversible: 'Comprendo che questa azione è irreversibile',
      bioConfirmWord: 'ELIMINA',
      bioInputPlaceholder: 'Scrivi ELIMINA per confermare',
      accountModal1Title: 'Eliminare il Tuo Account?',
      accountModal1Message: "L'eliminazione del tuo account rimuoverà permanentemente tutte le tue biografie, dati e profilo. Questa azione non può essere annullata.",
      bioCount: 'Hai {count} biografia/biografie che saranno eliminate',
      accountModal2Title: 'Eliminazione Permanente Account',
      accountModal2Message: 'Questa azione è irreversibile. Una volta eliminato il tuo account:\n• Tutte le tue biografie saranno eliminate permanentemente\n• Il tuo profilo e i tuoi dati saranno rimossi\n• Non potrai recuperare nessuna informazione\n• Questa azione è conforme alle leggi svizzere sulla protezione dei dati (LPD/GDPR diritto alla cancellazione)',
      checkboxAllData: 'Comprendo che tutti i miei dati saranno eliminati permanentemente',
      accountConfirmWord: 'ELIMINA IL MIO ACCOUNT',
      accountInputPlaceholder: 'Scrivi ELIMINA IL MIO ACCOUNT per confermare',
      buttonCancel: 'Annulla',
      buttonContinue: 'Continua',
      buttonDeleteBio: 'Elimina Permanentemente',
      buttonDeleteAccount: 'Elimina Account Permanentemente',
      successToastBio: 'La tua biografia è stata eliminata.',
      errorDeleteBio: 'Impossibile eliminare la biografia. Riprova.',
      successMessageAccount: 'Il tuo account è stato eliminato',
    },
    aiUsage: {
      dailyLimit: '40 azioni/giorno',
      weeklyLimit: '150 azioni/settimana',
      dailyLimitReached: 'Limite giornaliero AI raggiunto',
      weeklyLimitReached: 'Limite settimanale AI raggiunto',
      dailyLimitDetail: 'Hai esaurito le 40 azioni AI di oggi. Il limite si rinnova a mezzanotte UTC.',
      weeklyLimitDetail: 'Hai esaurito le 150 azioni AI di questa settimana. Il limite si rinnova lunedì.',
      resetsAt: 'Si rinnova alle',
      today: 'Oggi',
      thisWeek: 'Questa settimana',
      usageIndicatorTitle: 'Utilizzo AI',
      unlimited: 'Illimitato',
    },
    photos: {
      panelTitle: 'Foto',
      counter: '{count}/{max} foto',
      uploadButton: 'Carica foto',
      captionPlaceholder: 'Aggiungi una didascalia...',
      layoutLabel: 'Layout',
      layoutFullPage: 'Pagina intera',
      layoutCover: 'Copertina',
      layoutTwoVertical: 'Due foto — una sopra l\'altra',
      layoutTwoHorizontal: 'Due foto — impilate (coppia)',
      layoutThreeMixed: 'Tre foto — una larga sopra, due sotto',
      coverCompositeTitle: 'Foto di copertina (titolo)',
      customA5CoverLabel: 'Copertina personalizzata B5 (176×250 mm)',
      customA5CoverHint:
        "Carica un'immagine già impaginata in formato B5 (176×250 mm, 300 dpi consigliati). Se le proporzioni sono diverse, l'immagine appare intera su fondo beige.",
      galleryPhotosHeading: 'Galleria foto',
      deleteButton: 'Elimina foto',
      deleteConfirmTitle: 'Elimina foto',
      deleteConfirmMessage: 'Sei sicuro di voler eliminare questa foto? Questa azione non può essere annullata.',
      uploadProgress: 'Caricamento...',
      fileTooLarge: 'Il file è troppo grande. La dimensione massima è 20 MB.',
      invalidFileType: 'Tipo di file non valido. Carica un\'immagine JPG, PNG o WEBP.',
      uploadError: 'Caricamento foto fallito. Riprova.',
      heicUnsupported: 'Il formato HEIC non è supportato. Salva la foto come JPEG e riprova.',
      fileCorrupt: 'Il file è danneggiato o non è un\'immagine leggibile. Prova con un\'altra foto.',
      tooManyPixels: 'L\'immagine è troppo grande (troppi pixel). Riduci la risoluzione e riprova.',
      photosLocked: 'In questo stato la biografia non si può più modificare, quindi non è possibile aggiungere foto.',
      limitReached: 'Hai raggiunto il massimo di {max} foto per biografia.',
      deleteError: 'Eliminazione foto fallita. Riprova.',
      viewGrid: 'Vista miniature',
      viewDetail: 'Vista dettagliata',
      gridEditHint: 'Trascina per riordinare. Clicca una foto per didascalia e layout.',
      editionCaptionsTitle: 'Didascalie delle foto',
      editionCaptionsProgress: 'Tradotte {n} su {m} didascalie dell\'originale',
      editionCaptionsRule:
        'Una foto senza didascalia tradotta si vede senza didascalia: la didascalia dell\'originale non si usa mai al suo posto.',
      editionCaptionsOriginalPrefix: 'Originale:',
      editionCaptionsOriginalEmpty: 'L\'originale non ha didascalia',
      editionCaptionsPlaceholder: 'Didascalia in {language}',
      editionCaptionsSaved: 'Salvato',
      editionCaptionsSaveFailed: 'Non salvato, riprova',
      editionCaptionsLocked: 'La traduzione non è più modificabile in questo stato',
      editionCaptionsEmpty: 'L\'originale non ha ancora foto di galleria.',
      editionCaptionsLoading: 'Caricamento foto…',
      editionCaptionsLanguageFallback: 'questa lingua',
      editionCaptionsReadOnly: 'Le didascalie non si possono modificare nello stato attuale di questa traduzione.',
      editionCaptionsCoverTitle: 'Copertina',
      editionCaptionsCoverNote:
        'È la copertina dell\'originale: resta la stessa nella traduzione e non ha didascalia',
    },
    admin: {
      freezeBiography: 'Congela biografia',
      freezeConfirmTitle: 'Congelare questa biografia?',
      freezeConfirmMessage: 'Questa azione renderà la biografia completamente di sola lettura per l\'autore. Non può essere annullata dall\'editor.',
      freezing: 'Congelamento...',
      frozenBannerTitle: 'Questa biografia è stata congelata',
      frozenBannerMessage: 'Questa biografia è di sola lettura e non può essere modificata.',
      usersSupporterAdd: 'Segna come sostenitore',
      usersSupporterRemove: 'Togli il segno di sostenitore',
      usersSupporter: 'Sostenitore',
      bioActionExtendDeadline: 'Concedi altri 6 mesi',
      bioDueDate: 'Da concludere entro',
      moderationTitle: 'Moderazione',
      moderationSubtitle: 'Segnalazioni utenti e contenuti segnalati — per la revisione AI dell\u2019autore usa Revisione',
      emailReportOpen: 'Apri una pratica da email',
      emailReportTitle: 'Segnalazione arrivata per email',
      emailReportBiographyId: 'Identificativo della scheda',
      emailReportName: 'Nome di chi ha scritto',
      emailReportEmail: 'Email di chi ha scritto',
      emailReportDescription: 'Che cosa ha scritto',
      emailReportSubmit: 'Apri la pratica',
      emailReportSuccess: 'Pratica aperta',
      emailReportError: 'Non sono riuscito ad aprire la pratica',
      moderationUnassignedBadge: 'non assegnate',
      filterStatus: 'Stato',
      filterType: 'Tipo',
      filterSort: 'Ordina',
      filterAll: 'Tutti',
      statusUnassigned: 'Non assegnato',
      statusAssigned: 'Assegnato',
      statusInReview: 'In revisione',
      statusDecided: 'Deciso',
      sortNewest: 'Più recenti',
      sortOldest: 'Meno recenti',
      typeLevel1: 'Livello 1 – Bloccato',
      typeLevel2: 'Livello 2 – Revisione',
      typeLevel3: 'Livello 3 – Avviso',
      typeUserReport: 'Segnalazione utente',
      typeLivingPerson: 'Persona vivente',
      typeRightToOblivion: 'Diritto all\'oblio',
      typeImpersonation: 'Impersonificazione',
      typeCopyright: 'Copyright',
      typeOther: 'Altro',
      typeIllegalContent: 'Contenuto illegale',
      typeSensitivePersonalData: 'Dati personali sensibili',
      typeDefamation: 'Diffamazione',
      colDate: 'Data',
      colType: 'Tipo',
      colBiography: 'Biografia',
      colStatus: 'Stato',
      colAiSummary: 'Riepilogo AI',
      colActions: 'Azioni',
      actionOpen: 'Apri',
      noReports: 'Nessuna segnalazione trovata.',
      loadingReports: 'Caricamento segnalazioni…',
      errorLoading: 'Impossibile caricare le segnalazioni.',
      unknownBiography: 'Biografia senza titolo',
      unknownAuthor: 'Autore sconosciuto',
      aiNoSummary: 'Nessun riepilogo disponibile',
      panelBiographyInfo: 'Biografia',
      panelReportInfo: 'Dettagli segnalazione',
      panelActions: 'Azioni moderatore',
      panelInternalNotes: 'Note interne',
      viewBiography: 'Visualizza biografia',
      biographyStatus: 'Stato',
      aiViolationLevel: 'Livello violazione AI',
      aiSummaryFull: 'Riepilogo analisi AI',
      flaggedPassages: 'Passaggi segnalati',
      flaggedPassageReason: 'Motivo',
      flaggedPassageLevel: 'Livello',
      reporterEmail: 'Segnalato da',
      reporterReason: 'Categoria motivo',
      reporterDetails: 'Dettagli',
      userReportDetails: 'Dettaglio segnalazione',
      noReportDescription: 'Nessun dettaglio aggiuntivo.',
      reportedAt: 'Segnalata il',
      noFlaggedPassages: 'Nessun passaggio segnalato.',
      reportLockedByOther: 'Questa segnalazione è in revisione da {name}.',
      reportLockedByOtherFallback: 'un altro revisore',
      moderationConflictError: 'Un altro revisore ha inviato una decisione mentre eri in revisione. Ricarica la pagina.',
      moderationActionError: 'Impossibile completare l\'azione di moderazione.',
      moderationReaderReportHint: 'Le segnalazioni dei lettori non ritirano la biografia dalla pubblicazione. Resta visibile finché non la congeli o la rimuovi.',
      dismissReportKeepPublished: 'Archivia segnalazione (resta pubblicata)',
      confirmDismissReport: 'Archiviare questa segnalazione?',
      confirmDismissReportDetail: 'La biografia resta pubblicata. L\'autore non riceverà notifiche.',
      notifyReportDismissed: 'Una segnalazione sulla tua biografia è stata esaminata e archiviata.',
      freezeAndNotifyAuthor: 'Congela e notifica autore',
      confirmFreezeAndNotify: 'Congelare e notificare l\'autore?',
      confirmFreezeAndNotifyDetail: 'La biografia resta pubblicata ma diventa di sola lettura per l\'autore. Verrà inviato il tuo messaggio.',
      confirmRequestRevision: 'Chiedi la revisione all’autore',
      confirmRequestRevisionDetail: 'La scheda esce dal catalogo pubblico. L’autore ha 30 giorni per rimandare il testo. Nel frattempo non torna visibile.',
      appealUphold: 'Accogli il ricorso',
      appealReject: 'Respingi il ricorso',
      appealReason: 'Motivo del ricorso',
      reviewNotifyError: 'Decisione salvata, ma l\'avviso all\'autore non è partito.',
      notifyFrozenFromReport: 'La tua biografia è stata congelata in seguito a una segnalazione. Controlla le notifiche.',
      moderationFreezeWhileReviewingDetail: 'La biografia diventa di sola lettura per l\'autore e la segnalazione viene chiusa.',
      takeOwnership: 'Prendi in carico',
      takingOwnership: 'Prendendo in carico…',
      approveAndPublish: 'Approva e pubblica',
      publishWithWarning: 'Pubblica con avviso',
      returnToAuthor: 'Restituisci all\'autore',
      removeBiography: 'Rimuovi biografia',
      messageToAuthor: 'Messaggio all\'autore',
      messageToAuthorPlaceholder: 'Spiega cosa deve essere corretto…',
      confirmApprove: 'Approvare e pubblicare?',
      confirmApproveDetail: 'La biografia verrà pubblicata e l\'autore sarà notificato.',
      confirmPublishWarning: 'Pubblicare con avviso?',
      confirmPublishWarningDetail: 'La biografia verrà pubblicata ma l\'autore riceverà un promemoria sulle linee guida.',
      confirmReturn: 'Restituire all\'autore?',
      confirmReturnDetail: 'La biografia tornerà in bozza e l\'autore riceverà il tuo messaggio.',
      confirmRemove: 'Rimuovere la biografia?',
      confirmRemoveDetail: 'Questo rimuoverà definitivamente la biografia. L\'autore verrà notificato. Azione irreversibile.',
      confirmAction: 'Conferma',
      cancelAction: 'Annulla',
      internalNotesPlaceholder: 'Aggiungi note interne (non visibili agli utenti)…',
      saveNotes: 'Salva note',
      savingNotes: 'Salvataggio…',
      notesSaved: 'Note salvate',
      notifyPublished: 'La tua biografia è stata revisionata e pubblicata.',
      notifyPublishedWarning: 'La tua biografia è stata pubblicata. Ti invitiamo a rivedere le nostre linee guida.',
      notifyReturned: 'La tua biografia è stata restituita per revisione.',
      notifyRemoved: 'La tua biografia è stata rimossa per violazione delle linee guida.',
      assignedToYou: 'Assegnato a te',
      assignedToOther: 'Assegnato a un altro revisore',
      usersTitle: 'Gestione Utenti',
      usersSubtitle: 'Gestisci ruoli e account degli utenti',
      usersNavLink: 'Utenti',
      usersSearchPlaceholder: 'Cerca per nome o email…',
      usersColAvatar: 'Avatar',
      usersColName: 'Nome',
      usersColEmail: 'Email',
      usersColRole: 'Ruolo',
      usersColJoined: 'Iscritto',
      usersColBiographies: 'Biografie',
      usersColActions: 'Azioni',
      usersSaveRole: 'Salva ruolo',
      usersRoleUser: 'Utente',
      usersRoleReviewer: 'Revisore',
      usersRoleAdmin: 'Admin',
      usersRoleSuperAdmin: 'Super Admin',
      usersChangeRoleTitle: 'Cambia ruolo',
      usersChangeRoleMessage: "Cambia il ruolo di {name} da {old} a {new}?",
      usersChangeRoleFrom: 'da',
      usersChangeRoleTo: 'a',
      usersRoleUpdated: 'Ruolo aggiornato con successo',
      usersCannotChangeSelf: 'Non puoi cambiare il tuo ruolo.',
      usersCannotChangeSelfTooltip: 'Non puoi cambiare il tuo ruolo',
      usersPrev: 'Precedente',
      usersNext: 'Successivo',
      usersPageOf: 'di',
      usersAccessDenied: 'Accesso Negato',
      usersAccessDeniedMessage: 'Questa pagina è riservata ai super amministratori.',
      usersPageRestrictedToAdmins: 'Questa pagina è riservata agli amministratori.',
      usersRedirectingIn: 'Reindirizzamento tra',
      usersLoadError: 'Impossibile caricare gli utenti.',
      usersColStatus: 'Account',
      usersStatusActive: 'Attivo',
      usersStatusSuspended: 'Sospeso',
      usersStatusWaitlist: 'Lista d’attesa',
      usersFilterAll: 'Tutti gli account',
      usersGrantAccess: 'Dai accesso',
      usersSelectVisible: 'Seleziona visibili',
      usersSelectOldest: 'Seleziona i più vecchi',
      usersOldestCount: 'Quanti dei primi iscritti?',
      usersGrantConfirmTitle: 'Dare accesso a questi account?',
      usersGrantConfirmDetail:
        '{count} persone potranno accedere e scrivere. Ognuna riceverà un’email. Chi è già attivo viene saltato.',
      usersToastGranted: 'Accesso concesso: {granted}. Saltati (già attivi): {skippedActive}.',
      usersGrantNoneSelected: 'Seleziona almeno un account in lista d’attesa.',
      usersSuspend: 'Sospendi',
      usersReinstate: 'Riattiva',
      usersDeleteUser: 'Elimina utente',
      usersConfirmSuspendTitle: 'Sospendere questo account?',
      usersConfirmSuspendDetail:
        'L’utente verrà disconnesso, non potrà accedere e la biografia pubblica non sarà visibile. Verrà inviata un’email all’utente.',
      usersConfirmReinstateTitle: 'Riattivare questo account?',
      usersConfirmReinstateDetail: 'L’utente potrà di nuovo accedere. Verrà inviata un’email.',
      usersConfirmDeleteTitle: 'Eliminare definitivamente questo utente?',
      usersConfirmDeleteDetail:
        'L’account e i dati associati verranno rimossi. Operazione irreversibile. Verrà inviata un’email all’utente.',
      usersToastSuspended: 'Account sospeso.',
      usersToastReinstated: 'Account riattivato.',
      usersToastDeleted: 'Utente eliminato.',
      usersActionFailed: 'Operazione non riuscita. Riprova.',
      usersReviewerLanguages: 'Lingue di revisione',
      usersReviewerLanguagesSaved: 'Lingue revisore aggiornate.',
      usersReviewerLanguagesError: 'Impossibile aggiornare le lingue revisore.',
      overviewTitle: 'Panoramica Admin',
      overviewSubtitle: 'Stato della piattaforma e statistiche principali',
      navOverview: 'Panoramica',
      navModeration: 'Moderazione',
      navBiographies: 'Biografie',
      navPublicCatalog: 'Catalogo pubblico',
      navReview: 'Coda Revisione',
      navUsers: 'Utenti',
      navAiStats: 'Stat AI',
      reviewPageTitle: 'Coda Revisione Biografie',
      reviewPageSubtitle:
        'Coda revisione autore dopo screening AI — non include segnalazioni dei lettori (vedi Moderazione).',
      reviewColSubject: 'Soggetto',
      reviewColTitle: 'Titolo',
      reviewColAuthor: 'Autore',
      reviewColLanguage: 'Lingua',
      reviewColType: 'Tipo',
      reviewColSubmitted: 'Inviata il',
      reviewColRead: 'Leggi',
      reviewColActions: 'Azioni',
      reviewApprove: 'Approva',
      reviewReject: 'Rifiuta',
      reviewConfirmReject: 'Conferma Rifiuto',
      reviewCancelReject: 'Annulla',
      reviewReasonLabel: 'Motivo del rifiuto',
      reviewReasonPlaceholder: 'Spiega perché la biografia viene restituita per revisione…',
      reviewReasonRequired: 'Fornisci un motivo (almeno 10 caratteri).',
      reviewEmpty: 'Nessuna biografia in attesa di revisione',
      reviewEmptySubtitle: 'Tutto aggiornato! Non ci sono biografie nella coda di revisione.',
      reviewLoadError: 'Impossibile caricare la coda di revisione.',
      reviewApproveError: 'Impossibile approvare la biografia.',
      reviewRejectError: 'Impossibile rifiutare la biografia.',
      reviewFlaggedPassages: 'passaggi segnalati',
      reviewApprovePassage: 'Approva passaggio',
      reviewRejectPassage: 'Rifiuta passaggio',
      reviewAllPassagesReviewed: 'Tutti i passaggi revisionati — pronto per decidere',
      reviewAiReason: 'Motivazione AI',
      aiStatsPageTitle: 'Statistiche Utilizzo AI',
      aiStatsPageSubtitle: 'Monitora l\'utilizzo delle funzioni AI da parte di tutti gli utenti',
      aiStatsDataNote: 'Nota: i dati di utilizzo vengono conservati per 30 giorni.',
      aiStatsFilterToday: 'Oggi',
      aiStatsFilterLast7: 'Ultimi 7 giorni',
      aiStatsFilterLast30: 'Ultimi 30 giorni',
      aiStatsFilterAllTime: 'Tutto il tempo',
      aiStatsTotalRequests: 'Richieste AI totali',
      aiStatsUniqueUsers: 'Utenti unici',
      aiStatsMostUsedAction: 'Azione più usata',
      aiStatsAvgPerUser: 'Media richieste / utente',
      aiStatsSection1: 'Riepilogo',
      aiStatsSection2: 'Utilizzo per tipo di azione',
      aiStatsSection3: 'Utenti principali per utilizzo AI',
      aiStatsSection4: 'Utilizzo giornaliero (ultimi 14 giorni)',
      aiStatsColAction: 'Azione',
      aiStatsColCount: 'Richieste',
      aiStatsColName: 'Nome',
      aiStatsColEmail: 'Email',
      aiStatsColTotalRequests: 'Richieste totali',
      aiStatsColLastUsed: 'Ultimo utilizzo',
      aiStatsColDate: 'Data',
      aiStatsColUniqueUsers: 'Utenti unici',
      aiStatsNoData: 'Nessun dato per questo periodo.',
      aiStatsLoadError: 'Impossibile caricare le statistiche AI.',
      aiStatsNever: 'Mai',
      statTotalUsers: 'Utenti Totali',
      statNewThisWeek: 'Nuovi questa settimana',
      statActiveThisMonth: 'Attivi questo mese',
      statTotalBiographies: 'Biografie Totali',
      statPublished: 'Pubblicate',
      statUnderReview: 'In revisione',
      statRemoved: 'Rimosse',
      statOpenReports: 'Segnalazioni aperte',
      statInReview: 'In revisione',
      statResolvedThisWeek: 'Risolte questa settimana',
      sectionUsers: 'Utenti',
      sectionBiographies: 'Biografie',
      sectionModeration: 'Moderazione',
      sectionQuickActions: 'Azioni Rapide',
      quickActionModeration: 'Vai alla Moderazione',
      quickActionUsers: 'Gestisci Utenti',
      quickActionBiographies: 'Vedi Biografie',
      quickActionPublicCatalog: 'Apri catalogo pubblico',
      quickActionReview: 'Coda revisione',
      guardAccessDenied: 'Accesso negato',
      guardAccessDeniedMessage: 'Non hai i permessi per accedere a questa area.',
      guardRedirectingIn: 'Reindirizzamento tra {seconds}s…',
      overviewPeriodLast7Days: 'Ultimi 7 giorni',
      overviewPeriodLast30Days: 'Ultimi 30 giorni',
      overviewParseErrorBanner: '{count} {count, plural, one {biografia pubblicata} other {biografie pubblicate}} negli ultimi 7 giorni hanno saltato lo screening AI per errore di parsing. Potrebbero richiedere revisione manuale.',
      overviewKbDriftBanner:
        'Echo è alla versione {indexed} della knowledge base, il manuale in produzione è {build}. Rifai il seed per allineare le risposte.',
      overviewKbSeedAction: 'Ricarica la knowledge di Echo',
      maintenanceSection: 'Manutenzione',
      maintenanceTitle: 'Modalità manutenzione del sito',
      maintenanceDescription:
        'Se attiva, i visitatori vedono una pagina di manutenzione. Gli amministratori possono usare tutto il sito.',
      maintenanceEnabledLabel: 'Manutenzione accesa',
      maintenanceDisabledLabel: 'Manutenzione spenta',
      maintenanceConfirmTitle: 'Accendere la modalità manutenzione?',
      maintenanceConfirmDetail: 'Il sito sarà visibile solo agli amministratori.',
      maintenanceLastChanged: 'Ultima modifica di {who} il {when}',
      maintenanceNever: 'mai',
      maintenanceUnknownActor: 'sconosciuto',
      maintenanceLoadError: 'Impossibile caricare lo stato della manutenzione.',
      maintenanceSaveError: 'Impossibile aggiornare lo stato della manutenzione.',
      overviewViewAffected: 'Vedi biografie interessate',
      reviewConflictTitle: 'Un altro revisore sta lavorando su questa biografia',
      reviewConflictDescription: 'Un altro revisore ha questa biografia aperta. Procedendo annullerai il suo blocco e invierai la tua decisione.',
      reviewConflictCancel: 'Annulla',
      reviewConflictProceed: 'Procedi comunque',
      reviewInReviewLabel: 'In revisione',
      reviewUndo: 'Annulla',
      reviewPassagesRemaining: '{count} rimanenti',
      reviewCauseFlagged: 'Il controllo automatico ha dato un allarme: leggi tutto il testo.',
      reviewCauseFailed: 'Il controllo automatico non è riuscito: ripetilo o leggi tutto il testo.',
      reviewCauseTextChanged: 'Il testo è cambiato durante il controllo: ripetilo.',
      reviewCauseIncomplete: 'Il controllo non ha coperto tutto il testo: ripetilo o leggilo per intero.',
      reviewChecking: 'Controllo automatico in corso',
      reviewNoReader: 'Nessun revisore per questa lingua',
      reviewAssignedTo: 'Assegnata a {name}',
      reviewUnassigned: 'Non assegnata',
      reviewRetry: 'Ripeti il controllo',
      reviewRetryStarted: 'Controllo avviato. Se il testo lo supera, la biografia si pubblica da sola.',
      reviewRetryError: 'Non è stato possibile avviare il controllo. Riprova fra un minuto.',
      reviewRetryNoCover: 'Manca la foto di copertina: il controllo non può partire.',
      reviewNeedsNewCheck: 'Non pubblicata: il testo attuale non è stato controllato. Prima ripeti il controllo.',
      reviewSeverity1: 'Lieve',
      reviewSeverity2: 'Medio',
      reviewSeverity3: 'Grave',
      reviewPassageApproved: 'Passaggio approvato',
      reviewPassageRejected: 'Passaggio rifiutato',
      reviewPassageNoText: 'Il controllo non ha indicato la frase: leggi tutto il testo.',
      reviewPassageNotFound: '(non trovato nel testo: cercalo a mano)',
      reviewOpenText: 'Leggi il testo con i passaggi evidenziati',
      reviewTextNote: 'Questo è tutto il testo che sarà pubblicato.',
      reviewPhotosTitle: 'Foto',
      reviewPhotosNote: 'Le foto sono controllate automaticamente prima della pubblicazione, ma il controllo può sbagliare: guardale prima di approvare.',
      reviewPhotosError: 'Alcune foto non si sono caricate. Ricarica la pagina prima di approvare.',
      reviewLanguageTitle: 'Non è una delle tue lingue',
      reviewLanguageText: 'Questo testo è in «{language}», che non è fra le tue lingue di revisione. Approva solo se l’hai capito davvero.',
      reviewLanguageProceed: 'Approva comunque',
      reviewExpand: 'Mostra i passaggi segnalati',
      reviewCollapse: 'Nascondi i passaggi segnalati',
      reviewCausePhotos: 'Alcune foto non sono state controllate: ripeti il controllo o guardale tutte.',
      reviewCauseAuthor: 'Dubbi lievi: l’autore ha chiesto che decida una persona.',
      reviewCauseAfterRequest: 'Corretta dopo una richiesta di modifiche: controlla che la correzione basti.',
      reviewPhotoFlagged: 'Il dubbio riguarda questa foto: apri testo e foto per vederla.',
      reviewTranslate: 'Traduzione d’emergenza',
      reviewTranslateIntro: 'Da usare solo se non è disponibile nessuno che legga questa lingua. Una traduzione può smorzare o perdere un’offesa: nel dubbio, chiedi a chi conosce la lingua.',
      reviewTranslateReaders: 'Questi revisori leggono la lingua: {names}. La via normale è affidare il caso a loro. Continua solo se non sono disponibili.',
      reviewTranslateConfirm: 'Non sono disponibili: traduci',
      reviewTranslateProgress: 'Traduzione in corso: parte {done} di {total}',
      reviewTranslateDone: 'Traduzione automatica. Il suo uso è registrato nel caso.',
      reviewTranslateMissing: '(non tradotto: leggi l’originale)',
      reviewTranslateError: 'La traduzione si è interrotta. Riprova.',
      reviewTranslateNoCase: 'Questa biografia non ha un caso aperto: prima ripeti il controllo dalla coda.',
      reviewTranslateRetry: 'Continua la traduzione',
      reviewTranslateLabel: 'Traduzione',
      reviewBlocks: {
        freeflow: 'Testo',
        final_version: 'Versione finale',
        title_and_names: 'Titolo e nomi',
        photo_captions: 'Didascalie delle foto',
        life_events: 'Eventi della vita',
        relations: 'Relazioni',
        dedication: 'Dedica',
        epigraph: 'Epigrafe',
        preface: 'Prefazione',
        epilogue: 'Epilogo',
        acknowledgements: 'Ringraziamenti',
        specific_credits: 'Crediti',
      },
      reportLockWarning: 'Questa segnalazione è assegnata a un altro moderatore.',
      usersNoUsersFound: 'Nessun utente trovato',
      bioPageTitle: 'Tutte le Biografie',
      bioPageSubtitle: 'Sfoglia, cerca e gestisci tutte le biografie nel sistema',
      bioSearchPlaceholder: 'Cerca per titolo o autore…',
      bioFilterStatus: 'Stato',
      bioFilterType: 'Tipo',
      bioFilterSort: 'Ordina',
      bioFilterAll: 'Tutti',
      bioStatusDraft: 'Bozza',
      bioStatusPublished: 'Pubblicata',
      bioStatusUnderReview: 'In revisione',
      bioStatusPdfDraft: 'Bozza PDF',
      bioStatusLockedPendingScreening: 'In attesa di screening',
      bioStatusRemoved: 'Rimossa',
      bioStatusSuspendedPendingVerification: 'Sospesa in verifica',
      bioStatusRevisionRequested: 'Revisione richiesta',
      bioStatusRevisionPendingReview: 'Revisione in esame',
      bioStatusRevisionOverdue: 'Revisione scaduta',
      bioTypeAll: 'Tutti i tipi',
      bioTypeAutobiography: 'Autobiografia',
      bioTypeDeceased: 'Defunto',
      bioSortNewest: 'Più recenti',
      bioSortOldest: 'Meno recenti',
      bioSortRecentlyPublished: 'Pubblicati di recente',
      bioSortMostViews: 'Più visualizzate',
      bioCountOne: '{count} biografia',
      bioCountOther: '{count} biografie',
      usersCountOne: '{count} utente',
      usersCountOther: '{count} utenti',
      bioColTitle: 'Titolo',
      bioColAuthor: 'Autore',
      bioColType: 'Tipo',
      bioColStatus: 'Stato',
      bioColViews: 'Visualizzazioni',
      bioColCreated: 'Creata',
      bioColPublished: 'Pubblicata',
      bioColActions: 'Azioni',
      bioActionView: 'Visualizza',
      bioNoResults: 'Nessuna biografia trovata.',
      bioLoadError: 'Impossibile caricare le biografie.',
      bioPrev: 'Precedente',
      bioNext: 'Successiva',
      bioPageOf: 'di',
      bioPanelTitle: 'Dettagli Biografia',
      bioPanelSection1: 'Info Biografia',
      bioPanelSection2: 'Anteprima Contenuto',
      bioPanelSection3: 'Azioni Admin',
      bioPanelAuthor: 'Autore',
      bioPanelEmail: 'Email',
      bioPanelType: 'Tipo',
      bioPanelStatus: 'Stato',
      bioPanelPrivacy: 'Privacy',
      bioPanelCreated: 'Creata',
      bioPanelUpdated: 'Aggiornata',
      bioPanelShareToken: 'Token di condivisione',
      bioPanelNoContent: 'Nessuna sezione di contenuto trovata.',
      bioPanelOpenFull: 'Apri biografia completa',
      bioPrivatePrivacy: 'Privata',
      bioFamilyPrivacy: 'Famiglia',
      bioPublicPrivacy: 'Pubblica',
      bioActionForcePublish: 'Pubblica forzatamente',
      bioActionSetDraft: 'Imposta come bozza',
      bioActionRemove: 'Rimuovi biografia',
      bioActionRestore: 'Ripristina biografia',
      bioActionForcePublishConfirm: 'Pubblicare forzatamente questa biografia?',
      bioActionForcePublishDetail: 'La biografia verrà pubblicata immediatamente e l\'autore verrà notificato.',
      bioActionSetDraftConfirm: 'Tornare alla bozza?',
      bioActionSetDraftDetail: 'La biografia verrà restituita come bozza e l\'autore verrà notificato.',
      bioActionRemoveConfirm: 'Rimuovere questa biografia?',
      bioActionRemoveDetail: 'La biografia sarà nascosta a tutti gli utenti non staff. L\'autore verrà notificato. Questa azione è reversibile.',
      bioActionRestoreConfirm: 'Ripristinare questa biografia?',
      bioActionRestoreDetail: 'La biografia verrà ripristinata come bozza e l\'autore potrà rivederla.',
      bioActionConfirm: 'Conferma',
      bioActionCancel: 'Annulla',
      bioNotifyForcePublished: 'La tua biografia è stata pubblicata da un amministratore.',
      bioNotifySetDraft: 'La tua biografia è stata restituita come bozza da un amministratore.',
      bioNotifyRemoved: 'La tua biografia è stata rimossa da un amministratore.',
      bioNotifyRestored: 'La tua biografia è stata ripristinata. Puoi rivederla e ripubblicarla.',
      bioActionSuccess: 'Azione completata con successo.',
      bioActionError: 'Impossibile completare l\'azione.',
      bioActionFreeze: 'Congela biografia',
      bioActionUnfreeze: 'Scongela biografia',
      bioActionFreezeConfirm: 'Congelare questa biografia?',
      bioActionFreezeDetail: 'La biografia diventerà di sola lettura per l\'autore. L\'autore verrà notificato. Questa azione è reversibile.',
      bioActionUnfreezeConfirm: 'Scongelare questa biografia?',
      bioActionUnfreezeDetail: 'L\'autore riacquisterà pieno accesso alla modifica. L\'autore verrà notificato.',
      bioNotifyFrozen: 'La tua biografia è stata congelata da un amministratore ed è ora di sola lettura.',
      bioNotifyUnfrozen: 'La tua biografia è stata scongelata da un amministratore. Puoi modificarla di nuovo.',
      bioStatusFrozen: 'Congelata',
    },
    publicBiographies: {
      pageTitle: 'Biografie Pubblicate',
      pageSubtitle: 'Scopri storie di vita condivise con il mondo.',
      searchPlaceholder: 'Cerca per titolo o autore…',
      filterLanguage: 'Lingua',
      filterType: 'Tipo',
      filterAll: 'Tutti',
      typeAutobiography: 'Autobiografia',
      typeMemorial: 'Memoriale',
      provisionalMark: 'Nei primi 30 giorni',
      pioneer: 'Pioniere',
      featured: 'In evidenza',
      langAll: 'Tutte le lingue',
      chaptersCount: 'Capitoli',
      publishedOn: 'Pubblicato',
      readBiography: 'Leggi la biografia',
      noResults: 'Nessuna biografia trovata',
      noResultsSubtitle: 'Prova a modificare la ricerca o i filtri.',
      loading: 'Caricamento biografie…',
      errorLoading: 'Impossibile caricare le biografie.',
      untitled: 'Biografia senza titolo',
      unknownAuthor: 'Autore sconosciuto',
      featuredTitle: 'Storie in Evidenza',
      mostReadTitle: 'Più Lette',
      discoverTitle: 'Scopri',
      signIn: 'Accedi',
      startBiography: 'Inizia la tua biografia',
      viewsCount: 'visualizzazioni',
      langOriginal: 'Lingua originale',
      availableIn: 'Disponibile in',
      moreLanguagesAria: 'altre {count} lingue',
    },
    pwa: {
      installBannerText: 'Aggiungi Biography Library alla schermata principale',
      installButton: 'Installa',
      dismissButton: 'Chiudi',
      iosInstallText: "Per installare: tocca il pulsante Condividi (\u{1F4E4}) poi 'Aggiungi a schermata Home'",
    },
    meta: {
      tagline: 'Perché ogni vita merita di essere ricordata',
    },
    notifications: {
      title: 'Notifiche',
      empty: 'Non hai notifiche al momento. Controlla più tardi.',
      markAllRead: 'Segna tutto come letto',
      markAsRead: 'Segna come letto',
      unreadCount: '{count} da leggere',
      open: 'Apri',
      justNow: 'Adesso',
      biographyAutoPublished: 'La tua biografia è stata revisionata e pubblicata automaticamente.',
      reviewAssigned: 'Una biografia ti è stata assegnata per la revisione.',
    },
    errors: {
      title: 'Qualcosa è andato storto',
      description: 'Si è verificato un errore imprevisto. Il tuo lavoro è stato salvato automaticamente.',
      tryAgain: 'Riprova',
      goToDashboard: 'Vai alla Home',
    },
    settings: {
      biographyType: {
        label: 'Tipo di biografia',
        autobiography: 'Autobiografia',
        memorial: 'Memoriale',
      },
      coverMode: {
        label: 'Stile copertina',
        graphic: 'Grafico (colore brand)',
        photo: 'Foto (dalla galleria)',
        noPhotoWarning: 'Nessuna foto copertina selezionata. Vai alla galleria foto e imposta il layout di una foto su "Copertina".',
      },
      slug: {
        label: 'URL slug',
        helper: 'Usato nell\'URL pubblico. Solo lettere minuscole, numeri e trattini.',
        duplicateError: 'Questo slug è già in uso. Scegline un altro.',
      },
      coverPreview: 'Anteprima copertina',
      noCoverPhoto: 'Nessuna foto di copertina',
      goToPhotos: 'Aggiungi nelle Foto',
    },
    onboardingWizard: {
      stepProgress: 'Passo {current} di {total}',
      typeSubtitle: 'Indica per chi è questa biografia. Al passo successivo confermerai i tuoi diritti legali.',
      accountModelInfo:
        'Ogni account gestisce una sola biografia (autobiografia o memorial — scegli con attenzione). Per un altro progetto in futuro (es. la tua autobiografia e un memorial di famiglia), crea un nuovo account con un\'altra email. Altri familiari possono scrivere la loro prospettiva sulla stessa persona con account separati. Una volta pubblicato l\'originale, puoi aggiungerne le traduzioni come edizioni: non serve un altro account.',
      legalSubtitle: 'Leggi e conferma ogni dichiarazione per continuare.',
      pathTitle: 'Come vuoi lavorare?',
      pathSubtitle: 'Scegli il percorso iniziale. Potrai cambiare approccio in seguito.',
      pathHint: 'Dopo questo passo vedrai un breve tour guidato dell\'editor nella lingua scelta.',
      publishReadyDescription: 'Importa un testo già pronto e procedi verso pubblicazione ed export PDF.',
      skipForNow: 'Salta per ora',
      startTour: 'Crea e avvia il tour',
      resumeIntro: 'Riprendi introduzione',
      resumeIntroDescription: 'Continua la configurazione guidata da dove l\'avevi interrotta.',
      reviewIntro: 'Rivedi introduzione',
      tourCompleted: 'Tour completato — buona scrittura!',
      tourSkip: 'Salta tour',
      tourNext: 'Avanti',
      tourBack: 'Indietro',
      tourFinish: 'Fine',
      tourStepOptional: 'Puoi provare l\'azione evidenziata ora, oppure premere Avanti per continuare senza.',
      tourTryStep: 'Provalo',
      tryActionHint: 'Prova l\'azione evidenziata per continuare.',
    },
    onboardingTour: {
      sectionsOverviewTitle: 'Capitoli',
      sectionsOverviewDesc:
        'I capitoli compaiono qui quando segni un titolo di capitolo. Selezionane uno per saltare lì. Se l\'elenco è vuoto, il testo è comunque un pezzo solo.',
      bookTitleTitle: 'Titolo del libro',
      bookTitleDesc:
        'Il titolo è in cima al menu a sinistra. Cliccalo per rinominare la biografia. Il nome dell’autore è subito sotto.',
      privacyTitle: 'Visibilità',
      privacyDesc:
        'Sta dentro Strumenti. Cliccala per aprire una finestra in cui scegliere tra Privata (predefinita), Famiglia (con link copiabile) e Pubblica.',
      editorToolsTitle: 'Strumenti',
      editorToolsDesc:
        'Quasi tutti gli strumenti sono qui dentro: visibilità, i dati, note, foto, struttura del libro e revisione. Importa ed Esporta restano sopra questo pulsante, sempre visibili.',
      echoPanelTitle: 'Scrivi con Echo',
      echoPanelDesc:
        'Echo sta sotto il foglio. Fai domande o chiedi una bozza. Il testo pulito entra nella biografia solo se lo accetti.',
      editSectionTitle: 'Il foglio',
      editSectionDesc:
        'La biografia è un solo foglio. Puoi correggerlo, incollare o scrivere direttamente. Echo, sotto, propone aggiustamenti e fa domande. Il testo pulito entra solo se lo accetti.',
      chapterTitleTourTitle: 'Titolo di capitolo',
      chapterTitleTourDesc:
        'Segna una riga come titolo di capitolo. Compare nell\'elenco a sinistra e, nel PDF, è più grande e apre una pagina nuova. Il testo continua sulla stessa pagina.',
      aiCreditsTitle: 'Crediti AI',
      aiCreditsDesc:
        'Questo contatore mostra quante azioni assistite da AI ti restano oggi e questa settimana. Gli account standard hanno limiti giornalieri e settimanali. Puoi spegnere le funzioni IA nelle Impostazioni: così si cancella la memoria di Echo su tutte le tue biografie.',
      echoVoiceTitle: 'Voce di Echo',
      echoVoiceDesc:
        'Sotto la striscia nera di Echo, l’icona dell’altoparlante è con il microfono, a sinistra del campo di scrittura. Attiva o disattiva le risposte a voce, che partono spente. Puoi parlare senza interruzioni fino a 60 minuti per volta.',
      echoVoiceFreeflowTitle: 'Voce di Echo',
      echoVoiceFreeflowDesc:
        'Apri Echo dal pulsante flottante, poi usa l\'icona dell\'altoparlante nella chat per mutare o riattivare la voce.',
      notesTitle: 'Note e promemoria',
      notesDesc: 'Dentro Strumenti. Tieni qui appunti e promemoria, separati dal testo pubblicato.',
      photosTitle: 'Foto',
      photosDesc: 'Dentro Strumenti. Aggiungi immagini alla galleria e collegale ai capitoli.',
      importTextTitle: 'Importa testo',
      importTextDesc: 'Sempre visibile, subito prima di Esporta. Incolla o carica testo da Word, PDF o un file di testo.',
      exportTextTitle: 'Esporta PDF o testo',
      exportTextDesc:
        'Esporta è sempre visibile in fondo al menu laterale, accanto allo stato di salvataggio. Scarica PDF, TXT o DOCX. Il PDF è una prova di impaginazione finché non arrivi alla fase di revisione PDF, dove ogni scaricamento conta come bozza.',
      bookStructureTitle: 'Struttura libro',
      bookStructureDesc: 'Dentro Strumenti. Imposta copertina, crediti e impaginazione prima dell’export.',
      reviewPublicationTitle: 'Revisione e pubblicazione',
      reviewPublicationDesc:
        'Dentro Strumenti. Invia la biografia in revisione, controlla le bozze PDF e pubblica quando sei pronto.',
      freeflowEditorTitle: 'Area di scrittura',
      freeflowEditorDesc:
        'Questo è lo spazio principale per scrivere. Digita liberamente o incolla testo importato, poi usa gli strumenti nel pannello laterale.',
      echoBubbleTitle: 'Assistente Echo',
      echoBubbleDesc:
        'Tocca il pulsante Echo in basso a destra per aprire l\'assistente AI mentre scrivi.',
      publishImportTitle: 'Importa il testo',
      publishImportDesc: 'Porta sulla piattaforma la biografia già scritta tramite Importa.',
      publishFinalTitle: 'Versione finale',
      publishFinalDesc: 'Rifinisci il testo qui prima di passare alle bozze PDF e alla pubblicazione.',
      publishExportTitle: 'Esporta',
      publishExportDesc: 'Esporta una bozza PDF o una copia testo per vedere come apparirà il libro.',
      mobileMenuTitle: 'Menu capitoli e strumenti',
      mobileMenuDesc:
        'Su telefono e tablet, tocca l’icona menu a sinistra nell’intestazione del sito per aprire capitoli e strumenti. Il tour apre questo pannello nei passi successivi.',
      mobileSidebarOverviewHint:
        'L’elenco dei capitoli e gli strumenti sono in questo pannello. Su telefono e tablet si apre con l’icona menu a sinistra nell’intestazione del sito.',
      permanenceSelfTitle: 'I miei dati',
      permanenceSelfDesc:
        'Aprilo per scrivere il tuo nome, la nascita, i luoghi in cui hai vissuto e le persone legate a te. Non è il testo della storia: resta con la scheda.',
      permanenceMemorialTitle: 'Chi era questa persona',
      permanenceMemorialDesc:
        'Aprilo per scrivere il nome, nascita e morte, i luoghi in cui ha vissuto e le persone legate a questa vita. Non è il testo della storia: resta con la scheda.',
    },
    echo: {
      hubEmpty: 'Ciao! Sono Echo. Ti guido nella biografia — a voce o per iscritto.',
      resumeBiography: 'Continua: {title}',
      resumeButton: 'Riprendi biografia',
      newGuided: 'Racconta con l\'assistenza di Echo, la tua AI personale che ti guida passo passo.',
      newImport: 'Ho già un testo da importare',
      newPublishOnly: 'Prepara un testo esistente per la pubblicazione',
      myBiographies: 'Le mie biografie',
      pickBiography: 'Seleziona biografia',
      untitledBiography: 'Senza titolo',
      inputPlaceholder: 'Scrivi o usa il microfono…',
      statusListening: 'Ti ascolto…',
      statusSpeaking: 'Sto parlando…',
      statusThinking: 'Sto pensando…',
      statusFormulatingReply: 'Sto leggendo quello che mi hai scritto…',
      statusWelcome: 'Scrivi o usa il microfono — sono qui per guidarti',
      statusReady: 'Pronto per la prossima domanda',
      statusVoiceMuted: 'Solo testo — voce disattivata',
      statusPreparingReply: 'Sto preparando la risposta per te…',
      statusReadingMessage: 'Sto ancora lavorando…',
      statusWriting: 'Sto scrivendo…',
      statusWaitingLines: [
        'Sto leggendo quello che mi hai scritto…',
        'Ci penso un attimo…',
        'Sto preparando la risposta per te…',
        'Sto ancora lavorando…',
        'Ci metto un po\' di più, ma non mi sono fermato…',
        'Continuo, ci sono quasi…',
        'Grazie per l\'attesa, sto finendo…',
      ],
      statusStillWorking: 'Ci metto un po\' di più, ma non mi sono fermato…',
      statusSlowApology: 'Grazie per l\'attesa, sto finendo…',
      statusLoadingHistory: 'Recupero la conversazione…',
      statusLoadingOlder: 'Carico messaggi precedenti…',
      errorGeneric: 'Qualcosa è andato storto. Riprova.',
      aiFeaturesDisabled:
        'Le funzioni IA sono disattivate. Echo e gli altri strumenti di scrittura assistita tornano disponibili quando le riattivi dalle Impostazioni.',
      goToSettings: 'Vai alle Impostazioni',
      errorRateLimitBurst: 'Troppe richieste in poco tempo. Attendi un momento e riprova.',
      errorRateLimitDaily: 'Hai raggiunto il limite di oggi per Echo. Si rinnova a mezzanotte UTC.',
      errorNotAvailableForEdition: 'Echo non è disponibile su un’edizione in traduzione.',
      openEcho: 'Chiedi a Echo',
      assistantBar: 'Echo - il tuo assistente alla scrittura',
      panelEnlarge: 'Ingrandisci',
      panelReduce: 'Riduci',
      panelOpen: 'Apri Echo',
      panelClose: 'Chiudi Echo',
      closeEcho: 'Chiudi',
      aiToolsMenu: 'Strumenti AI',
      changePath: 'Cambia percorso',
      changePathTitle: 'Cambia percorso di scrittura',
      changePathDescription: 'Il contenuto sarà conservato. Puoi esportare una copia prima.',
      exportBeforeChange: 'Esporta copia prima',
      confirmPathChange: 'Converti e continua',
      onboardingWelcome: 'Benvenuto in Biography Library. Sono Echo — iniziamo.',
      pathChanged: 'Percorso aggiornato.',
      concentrationMode: 'Modalità concentrazione',
      exitConcentration: 'Esci dalla concentrazione',
      consultEcho: 'Echo',
      stopSpeaking: 'Interrompi',
      microphone: 'Microfono',
      recLabel: 'REC',
      recordingStopSend: 'Ferma e invia',
      recordingElapsed: 'Registrazione',
      recordingLimitWarning: 'La registrazione si ferma tra {seconds} secondi e viene inviata in automatico.',
      recordingLimitReached: 'Hai raggiunto il limite di {minutes} minuti: la registrazione è stata inviata.',
      voiceRetryTranscription: 'Riprova la trascrizione',
      voiceErrorPermission: 'Accesso al microfono negato. Consenti il microfono nelle impostazioni del browser e ricarica la pagina.',
      voiceErrorEmpty: 'Non ho sentito nessuna voce. Riprova.',
      voiceErrorNetwork: 'Problema di connessione durante la trascrizione. La registrazione è stata conservata: premi riprova.',
      voiceErrorServer: 'Trascrizione non riuscita. La registrazione è stata conservata: premi riprova.',
      voiceErrorExpired: 'La sessione è scaduta. Accedi di nuovo per usare la voce.',
      voiceErrorTooLong: 'La registrazione è troppo lunga per essere trascritta. Registra un messaggio più breve.',
      voiceErrorLimitBurst: 'Troppe registrazioni di seguito. La tua è stata conservata: aspetta un minuto e premi riprova.',
      voiceErrorLimitDaily: 'Hai raggiunto il limite di registrazioni vocali nelle 24 ore. Puoi continuare a scrivere con la tastiera e usare di nuovo la voce più tardi.',
      savedRecordingTitle: 'Il tuo racconto è al sicuro',
      savedRecordingDetail: 'Registrato il {when}, dura {length}. È su questo dispositivo e va ancora trasformato in testo.',
      savedRecordingDelete: 'Elimina',
      savedRecordingDeleteConfirm: 'Eliminare questa registrazione? Non si potrà recuperare.',
      savedRecordingKeep: 'Conservala',
      muteVoice: 'Disattiva voce di Echo',
      unmuteVoice: 'Attiva voce di Echo',
      speakingBanner: 'Echo sta leggendo ad alta voce…',
      activeSectionContext: 'Ora stai lavorando su: {section}',
      sectionSwitchPrefix: '[Ora sulla sezione «{section}»]',
      icebreakerHint: 'Puoi chiedere, per esempio:',
      icebreakerDefaultSection: 'questo capitolo',
      insertDraftPrompt: 'Inserire questo testo nell\'editor?',
      insertDraftConfirm: 'Inserisci nell\'editor',
      insertDraftDismiss: 'Più tardi',
      insertDraftDone: 'Testo inserito nell\'editor.',
      insertDraftCardTitle: 'Bozza per {section}',
      insertDraftCardSubtitle: 'Rileggi il testo qui sotto, poi inseriscilo nella biografia.',
      insertDraftLater: 'Più tardi',
      insertDraftShowPreview: 'Mostra anteprima completa',
      insertDraftHidePreview: 'Comprimi anteprima',
      insertDraftReady: 'Bozza pronta',
      insertDraftSectionMismatch: 'Verrà inserita in: {section} (non nel capitolo che stai visualizzando).',
      insertDraftSuccessTitle: 'Testo inserito',
      insertDraftSuccessBody: 'La bozza è stata aggiunta all\'editor. Puoi rivederla e modificarla quando vuoi.',
      insertDraftOpenEditor: 'Apri editor',
      insertDraftDialogTitle: 'Bozza inserita',
      insertDraftDialogDescription: 'Il testo è stato aggiunto a {section}. Apri l\'editor per verificarlo subito.',
      insertDraftContinueChat: 'Continua in chat',
      insertDraftPendingBadge: '{count} bozza da inserire',
      insertDraftReplaceCardTitle: 'Sostituisco un pezzo del testo',
      insertDraftReplaceCardSubtitle: 'Il testo qui sotto prende il posto di quello che hai già scritto. Non lo aggiungo in fondo.',
      insertDraftReplaceConfirm: 'Sostituisci',
      insertDraftReplacedLabel: 'Al posto di:',
      insertDraftReplaceAllCardTitle: 'Sostituisco ogni «{from}»',
      insertDraftReplaceAllCardSubtitle: 'Nel foglio, ogni «{from}» diventa «{to}».',
      insertDraftReplaceAllConfirm: 'Sostituisci tutti',
      insertDraftReplaceMissing: 'Non ho trovato quel pezzo nel foglio, quindi non ho aggiunto nulla in fondo.',
      insertDraftLocked: 'La biografia è in uno stato in cui il testo non si può modificare, quindi non ho aggiunto nulla.',
      undoLastChange: 'Annulla',
      undoLastChangeHint: 'Riporta il testo a com\'era prima dell\'ultimo cambio',
      loadOlderMessages: 'Carica messaggi precedenti',
      earlierConversations: 'Conversazioni precedenti',
      loadingOlderMessages: 'Caricamento…',
      ...getEchoGuideCopy('it'),
      icebreakerPools: getEchoIcebreakerPools('it'),
    },
  },
  fr: {
    common: {
      loading: 'Chargement...',
      saving: 'Enregistrement...',
      saved: 'Enregistr\u00e9',
      save: 'Enregistrer',
      cancel: 'Annuler',
      delete: 'Supprimer',
      edit: 'Modifier',
      create: 'Cr\u00e9er',
      back: 'Retour',
      close: 'Fermer',
      confirm: 'Confirmer',
      signOut: 'Se d\u00e9connecter',
    },
    textLanguage: {
      label: 'Langue du texte',
      toolbarButton: 'Langue',
      toolbarAria: 'Langue du texte : {name}',
      hint: 'La langue dans laquelle cette biographie est écrite. Ce n\'est pas la langue des menus.',
      interfaceLabel: 'Langue de l\'interface',
      searchPlaceholder: 'Chercher par nom ou code',
      regionLabel: 'Région (facultative)',
      regionHint: 'Par exemple BR pour le portugais du Brésil.',
      noResults: 'Aucune langue ne correspond.',
      pdfUnavailableTitle: 'Cette écriture n\'a pas encore de PDF',
      pdfUnavailableBody: 'Le fichier d\'impression ne couvre pas encore cette écriture. Le texte se lit ici et peut s\'exporter en texte. Lisez-le et confirmez que c\'est la version à publier.',
      declaration: 'J\'ai lu le texte et je confirme que c\'est la version que je veux publier.',
      confirmPublication: 'Confirmer et lancer le contrôle',
      heldForOriginal: 'Le contrôle est passé. La traduction sera publiée lorsque l\'original le sera.',
      originalNotPublished: 'La traduction s\'envoie quand l\'original est publié.',
      translationIdentical: 'Le texte est identique à l\'original : écrivez la traduction avant de l\'envoyer.',
    },
    translate: {
      menuItem: 'Traduire dans une autre langue',
      title: 'Traduire',
      instructions:
        'Traduisez votre histoire dans une autre langue. C\'est vous qui traduisez, ou quelqu\'un en qui vous avez confiance : Biography Library ne traduit pas à votre place et ne corrige pas le texte traduit, parce que seule la personne qui a écrit sait ce qu\'elle voulait dire. Le mode habituel est d\'importer depuis un fichier une traduction déjà prête et déjà relue, comme pour une importation normale ; autrement vous pouvez partir d\'une copie de l\'original ou d\'une page blanche et écrire ou coller le texte vous-même. Dans l\'éditeur vous pourrez le mettre en ordre à la main : chapitres, gras, italique et les autres outils de la barre. Il n\'y a ni le contrôle grammatical ni l\'assistant. La traduction est une deuxième édition de la même histoire : vous la modifiez quand vous voulez, elle passe le même contrôle que l\'original avant d\'être publiée et apparaît à côté de l\'original. Si vous utilisez un programme de traduction automatique, relisez tout avec attention avant d\'importer : le texte publié porte votre nom.',
      existingTitle: 'Éditions déjà présentes',
      open: 'Ouvrir',
      originalRevised: 'Original révisé après la traduction',
      startCopy: 'Partir d\'une copie de l\'original',
      startBlank: 'Partir d\'une page blanche',
      startImport: 'Importer une traduction déjà prête',
      create: 'Créer la traduction',
      creating: 'Création…',
      notPublishedHint: 'Vous pourrez commencer une traduction lorsque votre histoire sera publiée',
      languageLabel: 'Langue',
      bannerWriting: 'Vous écrivez la traduction en {language} de «{title}»',
      bannerOpenOriginal: 'Ouvrir l\'original',
      bannerManualOnly:
        'Ici le texte s\'importe déjà traduit et déjà relu, et se met en ordre à la main : chapitres, gras, italique et les autres outils de l\'éditeur. Dans une traduction il n\'y a ni le contrôle grammatical ni l\'assistant.',
      bookStructureReminder:
        'Dans l\'original sont remplis : {parts}. Dans cette traduction, pas encore.',
      driftMessage:
        'L\'original a été révisé après le dernier alignement de cette traduction. Vérifiez si la traduction doit être mise à jour.',
      driftConfirm: 'J\'ai vérifié, c\'est aligné',
      originalUnpublishedNote:
        'L\'original n\'est pas publié : vous pouvez écrire, mais vous ne pourrez envoyer la traduction que lorsqu\'il le sera de nouveau.',
      identicalSections: '{count} sections sont encore identiques à l\'original',
      identicalSectionOne: '1 section est encore identique à l\'original',
      managedByOriginal: 'Géré par l\'original',
      coverMissingOnOriginal:
        'Cette traduction utilise la couverture de l\'original, mais l\'original n\'en a pas. Ajoutez-en une dans l\'histoire originale, puis revenez ici.',
      noticeTitle: 'Vous écrivez une traduction',
      noticeUnderstood: 'Compris',
      photoCaptionsReminder:
        'Légendes des photos à traduire : {missing} sur {total}',
      deleteEdition: 'Supprimer cette traduction',
      deleteEditionConfirm: 'Supprimer cette traduction ?',
      deleteEditionConfirmBody:
        'La traduction sera supprimée définitivement, avec son PDF et ses autres fichiers. Si elle est publiée, les lecteurs ne la trouveront plus. L’original et ses photos ne sont pas touchés.',
      errorInvalidLanguage: 'Cette langue n\'est pas acceptée pour le texte.',
      errorNotFound: 'L\'histoire originale est introuvable.',
      errorForbidden: 'Vous ne pouvez pas créer une traduction de cette histoire.',
      errorOriginalIsEdition: 'On ne traduit qu\'un original, pas une autre traduction.',
      errorFrozen: 'Cette histoire est gelée et ne peut pas être traduite.',
      errorOriginalNotPublished: 'Vous pourrez commencer une traduction lorsque votre histoire sera publiée.',
      errorLanguageAlreadyPresent: 'Une version dans cette langue existe déjà.',
      errorGeneric: 'Impossible de créer la traduction. Réessayez.',
      statusDraft: 'Brouillon',
      statusPublished: 'Publiée',
      statusOther: 'En cours',
      importTitle: 'Importer un texte déjà traduit',
      importDescription:
        'Téléversez un fichier ou collez un texte déjà traduit et déjà relu. Dans l\'éditeur vous le mettez en ordre à la main ; il n\'y a ni le contrôle grammatical ni l\'assistant.',
    },
    nav: {
      demoBiographies: 'Biographies démo',
      myBiography: 'Ma biographie',
      workspace: 'Workspace',
      dashboard: 'Accueil',
      biography: 'Biographie',
      settings: 'Param\u00e8tres',
      logout: 'D\u00e9connexion',
      admin: 'Admin',
      reviewer: 'Réviseur',
      notifications: 'Notifications',
      darkMode: 'Mode sombre',
      decreaseFontSize: 'R\u00e9duire la taille du texte',
      increaseFontSize: 'Augmenter la taille du texte',
      signOut: 'Se d\u00e9connecter',
    },
    auth: {
      login: 'Connexion',
      register: 'Inscription',
      email: 'Email',
      password: 'Mot de passe',
      name: 'Nom',
      confirmPassword: 'Confirmer le mot de passe',
      alreadyHaveAccount: 'Vous avez d\u00e9j\u00e0 un compte ?',
      dontHaveAccount: 'Vous n\'avez pas de compte ?',
      signIn: 'Se connecter',
      signUp: 'S\'inscrire',
      loggingIn: 'Connexion en cours...',
      creatingAccount: 'Cr\u00e9ation du compte...',
      welcomeBack: 'Bon retour',
      createYourAccount: 'Cr\u00e9ez votre compte',
      registerSubtitle: 'Commencez \u00e0 pr\u00e9server et partager des histoires de vie',
      fullName: 'Nom complet',
      yourName: 'Votre nom',
      emailPlaceholder: 'vous@exemple.com',
      enterPassword: 'Entrez votre mot de passe',
      atLeastSixChars: 'Au moins 10 caract\u00e8res',
      repeatPassword: 'R\u00e9p\u00e9tez votre mot de passe',
      passwordsDoNotMatch: 'Les mots de passe ne correspondent pas',
      passwordMinLength: 'Le mot de passe doit contenir au moins 10 caract\u00e8res',
      createOne: 'Cr\u00e9er un compte',
      createAccount: 'Cr\u00e9er un compte',
      forgotPassword: 'Mot de passe oubli\u00e9\u00a0?',
      forgotPasswordTitle: 'R\u00e9initialiser votre mot de passe',
      forgotPasswordSubtitle: 'Entrez votre adresse email et nous vous enverrons un lien pour r\u00e9initialiser votre mot de passe',
      forgotPasswordButton: 'Envoyer le lien de r\u00e9initialisation',
      forgotPasswordSending: 'Envoi en cours...',
      forgotPasswordSuccess: 'V\u00e9rifiez votre email',
      forgotPasswordSuccessDetail: 'Nous avons envoy\u00e9 un lien de r\u00e9initialisation du mot de passe \u00e0 votre adresse email. Veuillez v\u00e9rifier votre bo\u00eete de r\u00e9ception.',
      backToLogin: 'Retour \u00e0 la connexion',
      resetPassword: 'R\u00e9initialiser le mot de passe',
      resetPasswordTitle: 'D\u00e9finir un nouveau mot de passe',
      resetPasswordSubtitle: 'Entrez votre nouveau mot de passe ci-dessous',
      newPassword: 'Nouveau mot de passe',
      confirmNewPassword: 'Confirmer le nouveau mot de passe',
      resetPasswordButton: 'Mettre \u00e0 jour le mot de passe',
      resetPasswordUpdating: 'Mise \u00e0 jour...',
      resetPasswordSuccess: 'Mot de passe mis \u00e0 jour',
      resetPasswordSuccessDetail: 'Votre mot de passe a \u00e9t\u00e9 mis \u00e0 jour avec succ\u00e8s. Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.',
      resetPasswordInvalidLink: 'Lien invalide ou expir\u00e9',
      resetPasswordInvalidLinkDetail: 'Ce lien de r\u00e9initialisation du mot de passe a expir\u00e9 ou a d\u00e9j\u00e0 \u00e9t\u00e9 utilis\u00e9. Veuillez en demander un nouveau.',
      resetPasswordRequestNew: 'Demander un nouveau lien de r\u00e9initialisation',
      resetPasswordVerifying: 'V\u00e9rification de votre lien...',
      atLeastEightChars: 'Au moins 10 caract\u00e8res',
      verifyEmailTitle: 'V\u00e9rifiez votre email',
      verifyEmailSubtitle: 'Nous avons envoy\u00e9 un email de v\u00e9rification \u00e0 votre adresse. Veuillez v\u00e9rifier votre bo\u00eete de r\u00e9ception et cliquer sur le lien pour activer votre compte.',
      verifySentTo: 'Nous avons envoy\u00e9 un lien de confirmation \u00e0',
      verifyEmailDetail: 'Vous n\'avez pas re\u00e7u l\'email\u00a0? V\u00e9rifiez votre dossier spam ou renvoyez-le ci-dessous.',
      verifyEmailLinkSent: 'Nous vous avons envoy\u00e9 un lien de confirmation. Cliquez sur le lien dans l\'email pour activer votre compte.',
      verifyEmailAutoUpdate: 'Cette page se mettra \u00e0 jour automatiquement apr\u00e8s confirmation.',
      verifyEmailChecking: 'V\u00e9rification en cours...',
      verifyEmailAlreadyConfirmed: 'J\'ai d\u00e9j\u00e0 confirm\u00e9, connectez-moi',
      verifyEmailConfirmedTitle: 'Email confirm\u00e9\u00a0!',
      verifyEmailConfirmedDetail: 'Votre compte a \u00e9t\u00e9 v\u00e9rifi\u00e9. Redirection vers l’accueil...',
      verifyEmailFailedTitle: 'Echec de la v\u00e9rification',
      verifyEmailFailedDetail: 'Le lien de confirmation a expir\u00e9 ou a d\u00e9j\u00e0 \u00e9t\u00e9 utilis\u00e9. Veuillez en demander un nouveau.',
      verifyEmailResendSuccessInline: 'Email envoy\u00e9\u00a0! V\u00e9rifiez votre bo\u00eete de r\u00e9ception.',
      verifyEmailDidntReceive: 'Vous n\'avez pas re\u00e7u l\'email\u00a0? Renvoyez-le',
      resendVerification: 'Renvoyer l\'email de v\u00e9rification',
      resendVerificationSending: 'Envoi en cours...',
      resendVerificationSuccess: 'Email de v\u00e9rification envoy\u00e9',
      useAnotherEmail: 'Utiliser une autre adresse email',
      resendCooldown: 'Renvoyer dans {seconds}s',
      resendNewConfirmEmail: 'Envoyer un nouvel email de confirmation',
      invalidCredentials: 'Email ou mot de passe incorrect. Vérifiez et réessayez.',
      emailNotVerified: 'Email non v\u00e9rifi\u00e9',
      emailNotVerifiedDetail: 'Veuillez v\u00e9rifier votre adresse email pour acc\u00e9der à l’accueil.',
      mustAcceptTerms: 'Obligatoire \u2014 vous devez accepter les conditions pour continuer',
      accountSuspended:
        'Votre compte a \u00e9t\u00e9 suspendu. Si vous pensez qu\u2019il s\u2019agit d\u2019une erreur, r\u00e9pondez \u00e0 l\u2019e-mail re\u00e7u.',
      registrationLanguage: 'Votre langue',
      registrationLanguageHint:
        'Les e-mails, l\u2019onboarding et l\u2019interface utiliseront cette langue. Ce choix ne pourra pas \u00eatre modifi\u00e9.',
      registrationLanguageAlertTitle: 'La langue ne pourra pas \u00eatre modifi\u00e9e',
      registrationLanguageAlertMessage:
        'La langue s\u00e9lectionn\u00e9e sera utilis\u00e9e pour les e-mails, l\u2019onboarding et toute l\u2019application. Apr\u00e8s l\u2019inscription, vous ne pourrez plus la modifier.',
      passwordRequirementsTitle: 'Exigences du mot de passe',
      passwordReqMinLength: 'Au moins 10 caract\u00e8res',
      passwordReqLowercase: 'Une lettre minuscule (a-z)',
      passwordReqUppercase: 'Une lettre majuscule (A-Z)',
      passwordReqDigit: 'Un chiffre (0-9)',
      passwordReqSymbol: 'Un symbole (par exemple ! ? # %)',
      passwordMissingPrefix: 'Il manque : ',
      passwordMissingConjunction: ' et ',
      passwordMissingMinLength: 'au moins 10 caract\u00e8res',
      passwordMissingLowercase: 'une lettre minuscule',
      passwordMissingUppercase: 'une lettre majuscule',
      passwordMissingDigit: 'un chiffre',
      passwordMissingSymbol: 'un symbole (par exemple ! ? # %)',
      passwordValid: 'Mot de passe valide',
      passwordPwned:
        'Ce mot de passe figure dans des listes de mots de passe compromis : choisissez-en un autre',
      passwordWeakCharacters:
        'Le mot de passe doit contenir au moins une lettre minuscule, une majuscule, un chiffre et un symbole',
      passwordWeakGeneric: 'Le mot de passe ne respecte pas toutes les exigences de s\u00e9curit\u00e9',
      showPassword: 'Afficher le mot de passe',
      hidePassword: 'Masquer le mot de passe',
    },
    waitlist: {
      landingTitle: 'Rejoindre la liste d’attente',
      landingLead:
        'Inscrivez-vous et rejoignez notre liste d’attente. Nous ouvrirons la plateforme progressivement selon la date d’inscription : si vous voulez être parmi les pionniers de Biography Library, inscrivez-vous maintenant.',
      landingBeta: 'La plateforme est en version bêta : certaines parties peuvent ne pas fonctionner correctement.',
      alreadyHaveAccess: 'Vous avez déjà accès ? Connexion',
      holdingTitle: 'Vous êtes sur la liste d’attente',
      holdingLead:
        'Nous ouvrirons l’accès progressivement, en commençant par les inscriptions les plus anciennes. Vous recevrez un e-mail lorsque ce sera votre tour. Vous n’aurez pas à vous inscrire à nouveau.',
      registeredOn: 'Vous vous êtes inscrit le {date}.',
      holdingBeta: 'La plateforme est en version bêta : certaines parties peuvent ne pas fonctionner correctement.',
      betaBanner: 'Biography Library est en version bêta. Certaines parties peuvent ne pas fonctionner correctement.',
      localSaveBanner: 'Après chaque session d’écriture, enregistrez une copie sur votre ordinateur.',
      exportHint: 'Dans l’éditeur, ouvrez Exporter et téléchargez un fichier texte UTF-8 et un PDF.',
      loginNotice:
        'Biography Library est en version bêta. Certaines parties peuvent ne pas fonctionner correctement. Après chaque session d’écriture, enregistrez une copie sur votre ordinateur. Dans l’éditeur, ouvrez Exporter et téléchargez un fichier texte et/ou un PDF.',
      loginNoticeClose: 'J’ai compris',
    },
    accountSettings: {
      language: 'Langue',
      languageLockedHint: 'Choisie \u00e0 l\u2019inscription et non modifiable.',
      appearance: 'Apparence',
      fontSize: 'Taille de la police',
      fontSizeSmall: 'Petit (90 %)',
      fontSizeNormal: 'Normal (100 %)',
      fontSizeLarge: 'Grand (115 %)',
      fontSizeExtraLarge: 'Très grand (130 %)',
      aiFeatures: 'Fonctions d’IA',
      aiFeaturesDescription:
        'Echo et les outils d’écriture. Si vous les désactivez, la mémoire d’Echo est effacée pour toutes vos biographies.',
      aiFeaturesPurgeRetry:
        'Les fonctions d’IA sont désactivées, mais la mémoire d’Echo n’a pas pu être entièrement effacée. Veuillez réessayer.',
      account: 'Compte',
      dangerZone: 'Zone de danger',
    },
    dashboard: {
      title: 'Mes Biographies',
      createBiography: 'Cr\u00e9er une Nouvelle Biographie',
      noBiographies: 'Commencez \u00e0 pr\u00e9server votre histoire',
      noBiographiesSubtitle: 'Cr\u00e9ez votre premi\u00e8re biographie pour commencer',
      totalBiographies: 'Biographies Totales',
      wordsWritten: 'Mots \u00c9crits',
      completedSections: 'Sections Compl\u00e9t\u00e9es',
      lastUpdated: 'Derni\u00e8re Mise \u00e0 Jour',
      draft: 'Brouillon',
      sectionsComplete: 'Sections Terminées',
      finalVersion: 'Version Finale',
      statusRemoved: 'Supprimée',
      private: 'Priv\u00e9e',
      family: 'Famille',
      public: 'Publique',
      welcome: 'Bienvenue',
      yourWorkspace: 'Votre espace de travail pour les biographies',
      yourBiographies: 'Vos Biographies',
      tryAgain: 'R\u00e9essayer',
      drafts: 'Brouillons',
      status: 'Statut',
      visibility: 'Visibilité',
      progress: 'Progrès',
      statusPublished: 'Publié',
      statusUnderReview: 'En cours d\'examen',
      statusPdfDraft: 'Brouillon PDF',
      statusLockedPendingScreening: 'En attente de filtrage',
      statusSuspendedPendingVerification: 'Suspendue en vérification',
      statusRevisionRequested: 'Révision demandée',
      statusRevisionPendingReview: 'Révision en examen',
      statusRevisionOverdue: 'Révision en retard',
      underReviewMessage: 'Notre équipe examine votre biographie. Vous serez informé du résultat.',
      untitledBiography: 'Biographie sans titre',
      goToWorkspace: 'Aller au Workspace',
      continueWriting: 'Continuer à écrire',
      startWriting: 'Commencer',
      continueLastSection: 'Continuer Dernière Section',
      updateAvailabilityMessage: 'Vous pouvez ajouter un nouveau chapitre à votre biographie une fois par an, pour raconter ce qui a changé dans votre vie.',
      oneBiographyLimit: 'Vous avez déjà une biographie. Chaque compte est limité à une biographie pour préserver la qualité.',
      nextChapterAvailableNow: 'Vous pouvez ajouter un nouveau chapitre à votre biographie.',
      nextChapterAvailableOn: 'Prochain chapitre disponible le {date}.',
      nextChapterCooldownDays: 'Encore {days} jours avant le prochain chapitre.',
    },
    biography: {
      newBiography: 'Nouvelle Biographie',
      biographyTitle: 'Titre de la Biographie',
      titlePlaceholder: 'ex., Mon histoire — vous pourrez modifier le titre plus tard',
      selectLanguage: 'Langue du Contenu',
      privacyLevel: 'Niveau de Confidentialit\u00e9',
      createButton: 'Cr\u00e9er la Biographie',
      creating: 'Cr\u00e9ation...',
      deleteTitle: 'Supprimer la Biographie',
      deleteMessage: '\u00cates-vous s\u00fbr de vouloir supprimer cette biographie ? Cette action ne peut pas \u00eatre annul\u00e9e.',
      deleting: 'Suppression...',
      sections: 'Sections',
      todos: '\u00c0 Faire',
      notes: 'Notes',
      aiSuggestions: 'Suggestions IA',
      aiTimeout: "L'IA prend trop de temps. Veuillez réessayer.",
      shareLink: 'Lien de Partage',
      export: 'Exporter',
      exporting: 'Exportation...',
      continueWriting: 'Continuer \u00e0 \u00c9crire',
      untitled: 'Sans titre',
      updated: 'Mis \u00e0 jour',
      startDescription: 'Commencez une nouvelle biographie pour capturer et pr\u00e9server une histoire de vie.',
      onlyYouCanAccess: 'Vous seul pouvez y acc\u00e9der',
      shareWithFamily: 'Partager avec les membres v\u00e9rifi\u00e9s de la famille',
      anyoneWithLink: 'Toute personne avec le lien peut voir',
      enterTitle: 'Veuillez entrer un titre',
      failedToCreate: 'Impossible de cr\u00e9er la biographie',
      notFound: 'Biographie introuvable.',
      returnToDashboard: 'Retour à l’accueil',
      startWritingButton: 'Commencer \u00e0 \u00c9crire',
      titleLabel: 'Titre',
      privacyLabel: 'Confidentialité',
      subjectNameLabel: 'Nom du protagoniste',
      subjectNamePlaceholder: 'ex., Francesco Brignole',
      writerNameLabel: 'Nom de l\u2019auteur',
      writerNamePlaceholder: 'Votre nom en tant qu\u2019auteur',
      writtenBy: 'Écrit par',
      memorialDetailsSubtitle: 'De qui parle cette biographie et qui l\u2019écrit ?',
      addAuthorName: 'Ajouter le nom de l\u2019auteur…',
    },
    writingModeOnboarding: {
      stepTitle: 'Comment souhaitez-vous écrire?',
      stepSubtitle: 'Choisissez comment démarrer votre biographie. Vous pourrez toujours exporter et réimporter votre contenu ultérieurement.',
      writeHereTitle: 'Écrire sur Biography Library',
      writeHereDescription: 'Composez votre biographie directement ici. Nous vous guiderons à travers les chapitres, ou vous pouvez écrire librement.',
      guidedChaptersLabel: 'Guidez-moi à travers les chapitres',
      guidedChaptersDescription: 'Approche structurée : enfance, famille, éducation, carrière et plus — un chapitre à la fois.',
      freewritingLabel: "J'écris librement",
      freewritingDescription: 'Écriture libre. Pas de structure fixe. Écrivez ou dictez dans votre propre style.',
      importTitle: 'Importer un texte existant',
      importDescription: 'Vous avez déjà une biographie écrite ou un document. Importez-le et utilisez Biography Library comme archive.',
      continueButton: 'Commencer à Écrire',
      backButton: 'Retour',
    },
    modeSwitchWarning: {
      step1Title: 'Attention : changer de mode supprimera votre contenu actuel',
      step1Message: 'Si vous passez de {from} à {to}, tout le texte que vous avez écrit en {from} sera définitivement supprimé. Cette action est irréversible.',
      step1Confirm: "Je comprends, continuer",
      step2Title: 'Exportez votre contenu avant de changer',
      step2Message: 'Avant de supprimer votre contenu en {from}, nous vous recommandons vivement de l\'exporter. Vous pourrez ensuite le réimporter dans le nouveau mode.',
      step2ExportButton: 'Exporter mon contenu maintenant (.txt et .docx)',
      step2SkipButton: "J'ai déjà une copie, ignorer l'exportation",
      step2Exporting: 'Exportation en cours...',
      step3Title: 'Supprimer définitivement le contenu en {from}?',
      step3Message: 'Vous êtes sur le point de supprimer définitivement tout votre contenu en {from}. Cela ne peut pas être récupéré.',
      step3Checkbox: 'Je comprends que mon contenu sera supprimé et que cela ne peut pas être annulé.',
      step3Confirm: 'Supprimer et changer de mode',
      step3Cancel: 'Conserver mon contenu, revenir en arrière',
      step3Deleting: 'Suppression en cours...',
      fromSections: 'sections',
      fromFreeflow: 'écriture libre',
      toSections: 'sections',
      toFreeflow: 'écriture libre',
      goBack: 'Revenir en arrière',
    },
    exportDialog: {
      title: 'Exporter la Biographie',
      description: 'Choisissez le format. Toute la page est exportée.',
      exportReviewLocked: 'L\'export est en pause pendant la révision. Vous pourrez le télécharger à nouveau quand le contrôle sera terminé.',
      pdfPreview: 'Aperçu PDF',
      previewAction: 'Aperçu',
      previewGenerating: 'Création de l\'aperçu...',
      pdfNotice: "L'exportation en PDF n'est disponible qu'une fois la biographie terminée et approuvée. Vous pouvez exporter aux formats TXT, RTF et DOCX en attendant.",
      formatLabel: "Format d'exportation",
      contentLabel: 'Sélection du contenu',
      allSections: 'Biographie complète (toutes les sections)',
      completedSections: 'Sections terminées uniquement',
      customSections: 'Sélectionner des sections spécifiques',
      additionalOptions: 'Options supplémentaires',
      separateFiles: 'Diviser en fichiers séparés par section (archive .zip)',
      includeNotesTodos: 'Inclure les notes et rappels',
      cancel: 'Annuler',
      export: 'Exporter',
      exporting: 'Exportation...',
      noSectionsError: 'Aucune section à exporter.',
      exportError: "Erreur lors de l'exportation. Réessayez.",
      fontLoadError: "Police non disponible — export annulé. Rechargez la page et réessayez.",
      pdfFormat: 'PDF - Document complet formaté',
      pdfB5Standard: 'PDF B5 (176×250mm)',
      txtFormat: 'TXT - Texte brut sans mise en forme',
      rtfFormat: 'RTF - Texte avec mise en forme de base',
      docxFormat: 'DOCX - Document Word',
      emptySection: '(vide)',
      createdWith: 'Créé avec Biography Library',
      allRightsReserved: '© {year} tous droits réservés',
      preface: 'Préface',
      epilogue: 'Épilogue',
      acknowledgements: 'Remerciements',
      specificCredits: 'Crédits',
      backCoverDescription:
        'Cette biographie a été gérée avec Biography Library, l’archive numérique de la mémoire humaine qui offre librement les outils pour créer et préserver votre propre histoire ou celle d’un proche.',
      backCoverPropertyStatement:
        "Le texte de cette biographie est la propriété exclusive de l’auteur, qui conserve tous les droits pour agir contre toute utilisation non autorisée, y compris l’usage à des fins d’entraînement d’IA.",
      backCoverAiStatement:
        "Biography Library interdit l’utilisation des contenus hébergés sur ses serveurs pour le text mining, l’entraînement d’IA ou le machine learning, conformément à la Loi suisse sur le droit d’auteur (LDA) et au droit d’usage exclusif de l’auteur en droit suisse.",
      backCoverFooter: 'Biography Library · biographylibrary.org',
      rightsReserved: "Tous droits réservés.",
      rightsLicensed: "Certains droits réservés : {license}.",
      backCoverLicenseStatement: "Le texte de cette biographie appartient à la personne qui l’a écrit et qui le partage sous la licence indiquée ci-dessus. Toute utilisation doit en respecter les conditions ; tout autre usage nécessite l’autorisation de l’auteur. Texte de la licence :",
      unprintableCharacters: "Le livre ne peut pas imprimer ces caractères : {characters}. Ils manqueront dans le PDF, mais restent en ligne et dans les fichiers Word et texte.",
      photoUnavailable: "Une photo n’a pas pu être téléchargée, le livre n’a donc pas été créé. Vérifiez votre connexion et réessayez. Si cela se reproduit, chargez de nouveau la photo dans la section Photos.",
      bookPartsUnavailable: "La dédicace, la préface ou d’autres parties du livre n’ont pas pu être lues, le livre n’a donc pas été créé. Veuillez réessayer.",
      noCoverPhotoWarning: 'Une photo de couverture est requise pour générer le PDF. Importez une photo et marquez-la comme couverture dans la section Photos.',
      pdfDraftNotice: 'Il s\'agit d\'un PDF de brouillon. Il reflète l\'état actuel de votre biographie et vous permet de vérifier la mise en page et le contenu avant de soumettre pour révision.',
      draftIterationNone: 'Aucun PDF de brouillon généré pour l\'instant. L\'exportation créera votre premier brouillon.',
      pdfLayoutProofNotice: 'Ce PDF est une épreuve de mise en page : il sert à vérifier la mise en page et le contenu. Il n\'est pas enregistré comme brouillon de révision et ne compte pas comme un tour.',
      draftIterationCurrent: 'Brouillon {n} déjà généré. L\'exportation créera le brouillon {next}.',
      draftIterationWarning: 'Vous avez déjà généré {n} brouillons PDF. Pensez à soumettre bientôt pour révision.',
      draftLimitReached: 'Vous avez atteint le nombre maximum de brouillons PDF pour cette biographie. Soumettez pour révision avant d\'en générer d\'autres.',
      draftPhaseRequiredBeforeDraft:
        'Démarrez la phase de révision PDF depuis l’éditeur (Démarrer la révision PDF) avant de télécharger des brouillons filigranés.',
      finalDraftConfirmTitle: 'Générer le Troisième et Dernier Brouillon',
      finalDraftConfirmDescription: 'Il s\'agit de votre troisième et dernier brouillon. Aucune révision supplémentaire ne sera autorisée après cette exportation. Assurez-vous que votre biographie est prête avant de continuer.',
      draftAiReviewTitle: 'Contrôle final avant impression',
      draftAiQuality: 'Qualité : {n}/5',
      draftAiUnavailable: 'Contrôle final indisponible. Vous pouvez tout de même approuver le PDF ; le contrôle de conformité reste séparé.',
      draftAiSeverity3Block: 'Avis seulement — ils ne bloquent pas l’approbation. C’est le contrôle de conformité qui décide de la publication.',
      draftAiStrengths: 'Points forts',
      draftAiSuggestions: 'Suggestions',
      draftAiSuggestionNarrative: 'Narratif',
      draftAiSuggestionCompleteness: 'Complétude',
      draftAiSuggestionClarity: 'Clarté',
      draftAiSuggestionStyle: 'Style',
      draftAiFeedbackUnavailable: 'Le contrôle final n’a pas pu s’exécuter pour cet export.',
      draftRecordUnavailable: 'Impossible d’enregistrer ce brouillon. Réessayez le téléchargement.',
      preprintCheckHint: 'Quand vous avez terminé, lancez un seul contrôle de qualité sur tout le texte. Il ne bloque pas l’approbation.',
      preprintCheckAction: 'Contrôle final avant impression',
      preprintCheckRunning: 'Contrôle…',
      preprintCheckWaiting: 'Le contrôle est en cours : gardez cette fenêtre ouverte.',
      preprintAlreadyChecked: 'Cette version du texte a déjà été contrôlée.',
      preprintLimitExhausted: 'Vous avez atteint la limite de contrôles finaux pour cette biographie sur les 30 derniers jours.',
      preprintPartOf: 'partie {n} sur {m}',
    },
    sectionTitles: {
      childhood: 'Enfance et Premières Années',
      family: 'Contexte Familial',
      education: '\u00c9ducation',
      career: 'Carri\u00e8re et Travail',
      'life-events': '\u00c9v\u00e9nements Importants de la Vie',
      relationships: 'Relations et Amour',
      challenges: 'D\u00e9fis et Le\u00e7ons Apprises',
      passions: 'Passions et Loisirs',
      legacy: 'H\u00e9ritage et Pens\u00e9es Finales',
      freeflow: 'Texte en flux libre',
      title_and_names: 'Titre et noms',
      final_version: 'Version finale',
      dedication: 'Dédicace',
      epigraph: 'Épigraphe',
      preface: 'Préface',
      epilogue: 'Épilogue',
      acknowledgements: 'Remerciements',
      specific_credits: 'Crédits spécifiques',
      photo_captions: 'Légendes des photos',
      life_events: 'Événements de vie',
      relations: 'Relations',
    },
    sections: {
      earlyYears: 'Premi\u00e8res Ann\u00e9es',
      family: 'Contexte Familial',
      education: '\u00c9ducation',
      career: 'Carri\u00e8re',
      relationships: 'Relations',
      achievements: 'R\u00e9alisations',
      challenges: 'D\u00e9fis',
      hobbies: 'Loisirs et Int\u00e9r\u00eats',
      legacy: 'H\u00e9ritage',
      noContent: 'Cette section est vide',
      noContentHint: 'Commencez \u00e0 \u00e9crire ou utilisez les suggestions IA pour vous aider',
      startWriting: 'Commencez \u00e0 \u00e9crire votre histoire ici...',
    },
    ai: {
      suggestions: 'Suggestions',
      improve: 'Am\u00e9liorer le Texte',
      expand: 'D\u00e9velopper le Contenu',
      grammar: 'V\u00e9rifier la Grammaire',
      guidedPrompt: 'Obtenir des Suggestions d\'\u00c9criture',
      generating: 'G\u00e9n\u00e9ration...',
      noSuggestions: 'S\u00e9lectionnez une section pour obtenir des suggestions IA',
    },
    editor: {
      authorCheck: {
        show: 'Afficher',
        hide: 'Masquer',
        title: 'Quelques points à regarder avant de publier',
        intro: 'Le contrôle automatique a quelques doutes légers : votre biographie n’est donc pas encore publiée. Vous pouvez corriger ces points et l’envoyer à nouveau, ou demander qu’une personne la lise telle quelle.',
        photo: 'Photo',
        cover: 'Photo de couverture',
        resend: 'Envoyer à nouveau',
        ask: 'Demander une révision',
        asked: 'Demande envoyée. Une personne lira votre biographie et nous vous préviendrons.',
        textChanged: 'La biographie a changé depuis le dernier contrôle. Envoyez-la à nouveau.',
      },
      checkGrammar: 'V\u00e9rifier la Grammaire',
      needHelp: 'Besoin d\'aide ?',
      summarize: 'R\u00e9sumer',
      aiOn: 'IA Activ\u00e9e',
      aiOff: 'IA D\u00e9sactiv\u00e9e',
      chars: 'caract\u00e8res',
      startWritingAbout: '\u00c9crivez \u00e0 propos de',
      markAsTodo: 'Marquer comme \u00e0 faire',
      grammarStyle: 'Grammaire et Style',
      analyzingWithAi: 'Analyse avec l\'IA...',
      lookingGood: 'Tout va bien !',
      noGrammarIssues: 'Aucun probl\u00e8me de grammaire ou de style trouv\u00e9.',
      suggestionsFound: 'suggestion(s) trouv\u00e9e(s)',
      original: 'Original',
      suggestion: 'Suggestion',
      accept: 'Accepter',
      reject: 'Rejeter',
      applied: 'Appliqu\u00e9',
      dismissed: 'Ignor\u00e9',
      unsaved: 'Non enregistr\u00e9',
      saveFailed: '\u00c9chec de l\'enregistrement',
      todoItems: '\u00c0 Faire',
      signInForAi: 'Vous devez \u00eatre connect\u00e9 pour utiliser les fonctionnalit\u00e9s IA. Veuillez rafra\u00eechir la page.',
      failedGrammar: 'Impossible de v\u00e9rifier la grammaire',
      grammarUnavailableForLanguage:
        'La vérification grammaticale n\u2019est pas disponible pour cette langue',
      selectParagraphForGrammar: 'Sélectionnez à la souris ou au clavier le passage à vérifier, puis appuyez de nouveau sur Vérifier la grammaire. Seul le texte sélectionné est envoyé à l\'IA : le reste de votre texte n\'est pas analysé.',
      grammarSelectionTitle: 'Sélectionnez le texte à vérifier',
      grammarSelectionTooLong: 'Vous avez sélectionné {count} caractères ; la vérification en accepte {max} au maximum. Sélectionnez un passage plus court, par exemple un paragraphe, et réessayez. Rien n\'a été envoyé à l\'IA.',
      grammarSelectionGotIt: 'Compris',
      grammarApplyFailed: 'Je n\'ai pas pu appliquer cette correction : le texte a changé ou le passage n\'est plus sélectionné. Sélectionnez-le de nouveau et revérifiez, ou modifiez à la main.',
      editorMode: 'Mode Éditeur',
      conversationMode: 'Mode Conversation',
      publishedChapterNotice: 'Ce chapitre est publié et ne peut pas être modifié.',
      freeFlowTab: 'Une page',
      sectionsTab: 'Chapitres',
      chaptersEmpty: 'Les chapitres apparaissent ici quand vous marquez un titre de chapitre.',
      addChapter: 'Ajouter un chapitre',
      newChapterTitle: 'Chapitre',
      tools: 'Outils',
      freeFlowReadOnly: 'La page (lecture seule)',
      importFreeFlowHint: 'Collez ou téléversez le texte tel quel. Les titres deviennent des chapitres, sur une seule page. Il n’est pas découpé en sections de vie fixes.',
      importSaveTo: 'Enregistrer dans',
      importDestinationFreeFlow: 'La page',
      importFieldNotEmpty: 'Ce champ contient déjà du texte. Que souhaitez-vous faire ?',
      importReplace: 'Remplacer',
      importAddAtEnd: 'Ajouter à la fin',
      exportModeFreeFlow: 'Toute la page est exportée.',
      exportModeSections: 'Toute la page est exportée.',
      bookStructureTitle: 'Structure du livre',
      bookStructureAuthorCopyrightPage:
        'Inclure une courte page de crédits auteur avant le titre (PDF). Le texte légal complet reste en quatrième de couverture.',
      bookStructureAuthorCopyrightPageShort: 'Page de copyright de l\'auteur',
      bookStructureFrontMatter: 'Pages liminaires',
      bookStructureBackMatter: 'Pages annexes',
      bookStructureDedication: 'Dédicace',
      bookStructureEpigraph: 'Épigraphe',
      bookStructureEpigraphQuote: 'Citation',
      bookStructureEpigraphSource: 'Attribution',
      bookStructurePreface: 'Préface / Incipit',
      bookStructureEpilogue: 'Épilogue',
      bookStructureAcknowledgements: 'Remerciements',
      bookStructureCredits: 'Crédits spécifiques',
      bookStructureDedicationPlaceholder: 'Ex. «À ma mère»',
      bookStructureEpigraphQuotePlaceholder: 'Texte de la citation…',
      bookStructureEpigraphSourcePlaceholder: 'Auteur, source…',
      bookStructurePrefacePlaceholder: 'Rédigez la préface…',
      bookStructureEpiloguePlaceholder: 'Rédigez l\'épilogue…',
      bookStructureAcknowledgementsPlaceholder: 'Rédigez les remerciements…',
      bookStructureCreditPlaceholder: 'Crédits spécifiques…',
      importNoticeSectionsMode: 'Le texte va sur la page unique. S’il y a déjà du texte, on vous demande de le remplacer ou de l’ajouter à la fin.',
      importNoticeFreeflowMode: 'Le texte entre dans la biographie tel quel, avec le gras, l\'italique et les guillemets. Les titres deviennent des chapitres dans la barre latérale.',
      importConflictQuestion: 'Il y a déjà un texte. Le remplacer, ou ajouter le nouveau à la fin ?',
      notSavedYet: 'Pas encore enregistré : nous réessayons automatiquement. Gardez cette fenêtre ouverte.',
      importFreeFlowReplace: 'Remplacer',
      importFreeFlowAppend: 'Ajouter à la fin',
      bookStructureMainText: 'Texte principal',
      bookStructureImportText: 'Importer le texte',
      bookStructureImportTitle: 'Importer le texte principal',
      bookStructureImportDescription: 'Collez votre texte ou téléchargez un fichier .txt. Cela remplacera le contenu principal actuel.',
      bookStructureImportPaste: 'Coller le texte',
      bookStructureImportPastePlaceholder: 'Collez votre texte ici…',
      bookStructureImportOrFile: 'ou télécharger un fichier',
      bookStructureImportSelectFile: 'Sélectionner un fichier .txt',
      bookStructureImportConfirm: 'Importer',
      bookStructureImportReplaceWarning: 'Le texte principal contient déjà du contenu. L\'importation le remplacera. Êtes-vous sûr ?',
      bookStructureImportReplace: 'Oui, remplacer',
      bookStructureImportCancel: 'Annuler',
      noChaptersWarning: 'Il n’y a pas encore de titres de chapitre. Le livre reste d’un seul tenant. Un titre peut être marqué plus tard.',
      revisionRequired: 'Révision requise. Le réviseur a signalé ce qui suit :',
      screeningTextChanged: 'Le texte a changé pendant la vérification, il n\'a donc pas été publié. L\'équipe de révision va l\'examiner.',
      screeningTooLong: 'Le contrôle automatique n\'a pas couvert tout le texte ; une personne l\'examinera avant la publication.',
      loadTextLostReadOnly:
        'Le texte enregistré ne correspond pas à celui que l\'éditeur a reconstruit. Rien n\'a été perdu. Rechargez la page ; si cela se reproduit, écrivez au support.',
      textLockedForStatus: 'Le texte ne peut pas être modifié tant que la biographie est dans cet état.',
      reopenForNewChapter: 'Rouvrir pour écrire un nouveau chapitre',
      reopenDialogTitle: 'Rouvrir votre biographie ?',
      reopenDialogBody: 'Pendant que vous écrivez le nouveau chapitre, votre biographie n\'est pas publiée : elle disparaît du catalogue public et de sa page publique jusqu\'à ce que la nouvelle version passe le contrôle et soit de nouveau publiée.',
      reopenConfirm: 'Rouvrir',
      reopenCancel: 'Laisser publiée',
      reopenDone: 'Votre biographie est de nouveau ouverte à la modification.',
      reopenCooldownToast: 'Le prochain chapitre ne pourra être écrit qu\'après la période d\'attente.',
      revisionFlaggedPassages: 'Passages signalés',
      revisionReviewerNote: 'Note du réviseur',
      revisionDismiss: 'Fermer',
      publicationStartPdfButton: 'Démarrer la révision PDF',
      publicationPdfDraftHint:
        'Téléchargez jusqu’à trois PDF filigranés depuis Exporter, puis approuvez la version finale pour lancer le filtrage automatique.',
      publicationApproveFinalButton: 'Approuver le PDF final et lancer le filtrage',
      publicationExportPdf: 'Exporter PDF',
      publicationLegacySubmitHint:
        'Pour le parcours prêt à l’impression (brouillons PDF → filtrage automatique), préparez d’abord la version finale à l’étape 1 ci-dessus : « Démarrer la révision PDF » apparaît ensuite. Vous pouvez encore soumettre ici pour un contrôle plus rapide sans phase PDF.',
      reviewPublication: {
        menuItem: 'Révision et publication',
        title: 'Révision et publication',
        description:
          'Complétez le parcours de révision et publiez votre biographie avec un export PDF prêt à l’impression.',
        incompleteMessage:
          'La page est encore vide. Écrivez ou importez la biographie avant la révision et la publication.',
        freeflowEmptyHint:
          'Ajoutez le texte de votre biographie dans l’éditeur avant de lancer la révision et la publication.',
        statusUnderReview: 'En révision',
        statusLockedPendingScreening: 'Filtrage en cours',
        underReviewHint:
          'Votre biographie est en cours de révision. Revenez ici une fois terminé pour continuer avec l’export PDF.',
        lockedPendingScreeningHint:
          'Votre PDF final a été approuvé et le filtrage automatique est en cours. Vous serez notifié à la fin.',
        screeningPendingHint:
          "L'analyse est en cours. Vous pouvez fermer cette page : nous vous écrirons dès qu'elle est prête. Si après vingt minutes vous n'avez pas de nouvelles, rouvrez la page : vous pourrez relancer l'analyse.",
        revisionFlaggedHint:
          'Certains passages ont été signalés. Modifiez les sections concernées dans l’éditeur, puis renvoyez pour le filtrage lorsque vous êtes prêt.',
        stepChapterOrderTitle: 'Préparer la version finale',
        stepChapterOrderDesc:
          'Réunissez vos chapitres dans l’ordre chronologique dans la version finale que vous relirez en PDF.',
        stepChapterOrderButton: 'Préparer la version finale',
        stepFreeflowPrepareTitle: 'Préparer le texte final pour le PDF',
        stepFreeflowPrepareDesc:
          'Enregistrez le texte de la page comme version finale pour lancer les brouillons PDF avec filigrane.',
        stepFreeflowPrepareButton: 'Préparer le texte final',
        stepSubmitTitle: 'Envoi rapide (legacy)',
        stepSubmitDesc:
          'Ignorez la phase brouillon PDF et envoyez directement au filtrage automatique. Pour des PDF prêts à imprimer, utilisez d’abord les étapes ci-dessus.',
        stepSubmitButton: 'Soumettre pour révision',
        stepPdfDraftTitle: 'Démarrer la révision PDF',
        stepPdfDraftDesc:
          'Générez des brouillons PDF filigranés, vérifiez la mise en page et la couverture, puis approuvez la version finale.',
        stepPdfDraftButton: 'Démarrer la révision PDF',
        stepExportTitle: 'Exporter le brouillon PDF',
        stepExportDesc: 'Téléchargez et prévisualisez votre brouillon PDF filigrané avant l’approbation finale.',
        stepExportButton: 'Ouvrir l’export',
        stepApproveTitle: 'Approuver le PDF final',
        stepApproveDesc: 'Confirmez que le PDF est prêt et lancez le filtrage automatique du contenu.',
        stepApproveButton: 'Approuver et lancer le filtrage',
        approveDisabledHint:
          'Exportez au moins un brouillon PDF filigrané avant d’approuver. Ouvrez Export pour générer votre premier brouillon.',
        approveAiPendingHint:
          'Attendez la fin de la révision IA du brouillon après l’export, ou exportez un nouveau brouillon si nécessaire.',
        backToWriting: 'Revenir à l’écriture',
        backToWritingDone: 'La biographie est de nouveau un brouillon. La révision du PDF recommencera du début.',
        textChanged: 'Le texte a changé pendant la préparation du PDF, il n’a donc pas été approuvé. Vérifiez-le et approuvez de nouveau.',
        finalPdfFailed: 'Le PDF définitif n’a pas pu être créé. Veuillez réessayer.',
        approveAiSuggestionsHint:
          'L’IA a suggéré des améliorations dans Export. Vous pouvez tout de même approuver si ce brouillon vous convient.',
        severity3BlockHint:
          'Ce brouillon contient des problèmes critiques signalés par l’IA. Consultez les retours et exportez un nouveau brouillon avant d’approuver.',
        publishedTitle: 'Publiée',
        publishedDesc: 'Votre biographie a passé le filtrage. Vous pouvez exporter le PDF final à tout moment.',
        draftProgress: 'Brouillons générés : {count}',
      },
    },
    formatting: {
      bold: 'Gras',
      italic: 'Italique',
      underline: 'Souligné',
      strikethrough: 'Barré',
      superscript: 'Exposant',
      subscript: 'Indice',
      alignLeft: 'Aligner à Gauche',
      alignCenter: 'Centrer',
      alignRight: 'Aligner à Droite',
      alignJustify: 'Justifier',
      heading1: 'Titre 1',
      chapterTitle: 'Titre de chapitre',
      heading2: 'Titre 2',
      heading3: 'Titre 3',
      paragraph: 'Paragraphe',
      bulletList: 'Liste à Puces',
      numberedList: 'Liste Numérotée',
      increaseIndent: 'Augmenter Retrait',
      decreaseIndent: 'Réduire Retrait',
      quote: 'Citation',
      horizontalRule: 'Ligne Horizontale',
      separator: 'Séparateur',
      clearFormatting: 'Effacer Mise en Forme',
      menu: 'Style',
      styleBold: 'Gras',
      styleItalic: 'Italique',
      styleTitle: 'Titre',
      styleBullet: 'Liste •',
      styleNumber: 'Liste #',
      styleQuote: 'Citation',
    },
    conversation: {
      finishSection: 'Terminer cette section',
      send: 'Envoyer',
      draftGenerated: 'Brouillon généré avec succès !',
      switchToEditorToRefine: 'Passez en Mode Éditeur pour affiner votre texte.',
    },
    status: {
      biographyCompleted: 'Biographie Termin\u00e9e',
      markedComplete: 'Cette biographie est marqu\u00e9e comme termin\u00e9e',
      draftBiography: 'Biographie en Brouillon',
      markCompleteWhenFinished: 'Marquer comme termin\u00e9e une fois finie',
      markComplete: 'Marquer comme Termin\u00e9e',
      markIncomplete: 'Rouvrir pour modifier',
      sectionCompletedHint: 'Cette section est marquée comme terminée. Cliquez sur « Rouvrir pour modifier » pour la modifier à nouveau.',
      markAsDraft: 'Marquer comme Brouillon',
      updating: 'Mise \u00e0 jour...',
      confirmCompleteTitle: 'Marquer la Biographie comme Termin\u00e9e ?',
      confirmCompleteMessage: '\u00cates-vous s\u00fbr de vouloir marquer cette biographie comme termin\u00e9e ? Une fois termin\u00e9e, vous devriez la partager avec au moins un membre de la famille ou un ex\u00e9cuteur pour en assurer la pr\u00e9servation.',
    },
    voice: {
      startRecording: 'D\u00e9marrer l\'Enregistrement',
      stopRecording: 'Arr\u00eater l\'Enregistrement',
      recording: 'Enregistrement...',
      transcribing: 'Transcription...',
      notSupported: 'Enregistrement vocal non support\u00e9 dans ce navigateur. Veuillez utiliser Chrome, Edge ou Safari.',
      permissionDenied: 'Acc\u00e8s au microphone refus\u00e9. Veuillez activer les permissions du microphone dans les param\u00e8tres de votre navigateur et recharger la page.',
      record: 'Enregistrer',
      clearTranscript: 'Effacer la transcription',
      microphoneDenied: 'Acc\u00e8s au microphone refus\u00e9.',
      noSpeechDetected: 'Aucune parole d\u00e9tect\u00e9e. R\u00e9essayez.',
      voiceNetworkError: 'Erreur r\u00e9seau. V\u00e9rifiez votre connexion.',
      voiceServiceUnavailable: 'Service vocal indisponible.',
      microphoneNotFound: 'Aucun microphone trouv\u00e9.',
      voiceUnknownError: 'Erreur de reconnaissance vocale. R\u00e9essayez.',
      voiceNotSupported: 'La saisie vocale n\'est pas support\u00e9e dans ce navigateur. Essayez Chrome ou Edge.',
    },
    share: {
      publicLink: 'Lien Public',
      copyLink: 'Copier le Lien',
      linkCopied: 'Lien Copi\u00e9',
      generateLink: 'G\u00e9n\u00e9rer un Lien de Partage',
      generating: 'G\u00e9n\u00e9ration...',
      shareDescription: 'G\u00e9n\u00e9rer un lien partageable pour cette biographie',
      publicViewDescription: 'Toute personne avec ce lien peut voir la biographie',
      familyViewDescription: 'Partagez ce lien avec les membres de la famille',
      copied: 'Copi\u00e9',
      copy: 'Copier',
      visibilityDialogSubtitle: 'Choisissez qui peut lire cette biographie. Par défaut, elle est privée.',
      privateModeDescription:
        'Vous seul pouvez lire cette biographie pendant l’écriture et dans vos archives personnelles. Elle n’apparaît jamais dans le catalogue public ni via un lien partagé.',
      familyModeDescription:
        'Toute personne disposant du lien ci-dessous peut lire la biographie, sans avoir besoin d’un compte ni de se connecter. Elle n’apparaît pas dans le catalogue public.',
      publicModeDescription:
        'Une fois publiée, la biographie apparaît dans le catalogue public et peut être lue par tous selon la licence ouverte que vous choisissez.',
      defaultBadge: 'Par défaut',
    },
    view: {
      accessDenied: 'Acc\u00e8s Refus\u00e9',
      notAvailable: 'Cette biographie n\'est pas disponible pour la consultation.',
      returnHome: 'Retour \u00e0 l\'Accueil',
      downloadPdf: 'T\u00e9l\u00e9charger le PDF',
      downloadRtf: 'T\u00e9l\u00e9charger RTF',
      downloadTxt: 'T\u00e9l\u00e9charger TXT',
      downloadDocx: 'T\u00e9l\u00e9charger DOCX',
      by: 'Par',
      writtenBy: 'Écrit par',
      preservingStories: 'Parce que chaque vie mérite d\'être rappelée',
      tokenMissing: 'Jeton d\'acc\u00e8s manquant',
      notFoundOrDenied: 'Biographie introuvable ou acc\u00e8s refus\u00e9',
      biographyPrivate: 'Cette biographie est priv\u00e9e',
      archivedBanner: 'Cette biographie a \u00e9t\u00e9 archiv\u00e9e.',
      provisionalMark: 'Dans les 30 premiers jours',
      pioneerNote: 'Elle fait partie des 10 000 premières biographies hébergées avec Biography Library',
      publishedOn: 'Publi\u00e9',
      reportButton: 'Signaler',
      reportModalTitle: 'Signaler cette biographie',
      reportModalSubtitle: 'Aidez-nous \u00e0 maintenir la biblioth\u00e8que s\u00fbre et exacte.',
      reportTypeLabel: 'Motif du signalement',
      reportTypePlaceholder: 'S\u00e9lectionnez un motif...',
      reportDescriptionLabel: 'D\u00e9tails suppl\u00e9mentaires (facultatif)',
      reportDescriptionPlaceholder: 'Fournissez tout contexte suppl\u00e9mentaire...',
      reportSubmit: 'Envoyer le signalement',
      reportSubmitting: 'Envoi en cours...',
      reportSuccess: 'Signalement re\u00e7u. Notre \u00e9quipe l\u2019examinera.',
      reportError: 'Une erreur s\'est produite. Veuillez r\u00e9essayer.',
      reportTypeLevel1: 'Contenu nuisible ou ill\u00e9gal',
      reportTypeLevel2: 'Discours haineux ou harc\u00e8lement',
      reportTypeLivingPerson: 'Cette personne est vivante',
      reportTypeRightToOblivion: 'Supprimer mes donn\u00e9es personnelles',
      reportTypeImpersonation: 'Fausse identit\u00e9',
      reportTypeCopyright: 'Violation du droit d\'auteur',
      reportTypeOther: 'Autre',
      reportTypeIllegalContent: 'Contenu illégal',
      reportTypeSensitivePersonalData: 'Données personnelles sensibles',
      reportTypeDefamation: 'Diffamation',
      reportRateLimited: 'Trop de signalements. Attendez une heure et réessayez.',
      writtenIn: 'Écrite en {language}',
      contentRightsNoticeAriaLabel: 'Avis de droit d\'auteur et d\'usage IA',
      contentRightsNoticeParagraph1:
        'Le texte de cette biographie est la propriété exclusive de l\'auteur, qui conserve tout droit d\'agir contre toute utilisation non autorisée, y compris pour l\'entraînement de systèmes d\'intelligence artificielle.',
      contentRightsNoticeParagraph2:
        'Biography Library interdit l\'utilisation des contenus hébergés sur ses serveurs pour le text mining, l\'entraînement IA ou le machine learning, conformément à la loi suisse sur le droit d\'auteur (LDA) et au droit exclusif d\'usage de l\'auteur prévu par le droit suisse.',
      pdfOriginalLanguage: 'PDF, TXT et DOCX disponibles uniquement dans la langue originale ({language})',
      downloadsUnavailable:
        'Les téléchargements Word et texte brut ne sont pas disponibles pour cette biographie. Vous pouvez toujours utiliser le bouton PDF ci-dessus.',
      languageNameEn: 'anglais',
      languageNameIt: 'italien',
      languageNameFr: 'français',
      languageNameDe: 'allemand',
      galleryPhotos: 'Photos',
      galleryLightboxTitle: 'Galerie photos',
      galleryLightboxPrevious: 'Photo précédente',
      galleryLightboxNext: 'Photo suivante',
      galleryPhotoCounter: 'Photo {current} sur {total}',
      galleryOpenPhoto: 'Voir la photo : {caption}',
      readIn: 'Lire en',
      originalEdition: 'original',
    },
    footer: {
      supportUs: 'Nous soutenir',
      hostedInSwitzerland: 'Biography Library - H\u00e9berg\u00e9 en Suisse',
      termsOfService: 'T&C',
      privacyPolicy: 'Confidentialit\u00e9',
      cookiePolicy: 'Cookies',
      credits: 'Crédits',
      umIdentifier: 'Identifiant UM',
    },
    helpDialog: {
      title: 'Aide',
      description: 'Demandez à Echo, ou téléchargez le manuel de la plateforme pour le lire hors ligne ou le charger dans n’importe quel assistant IA.',
      askEcho: 'Demander à Echo',
      requestAccess: 'Demander l’accès',
      downloadManual: 'Télécharger le manuel',
      downloadHint: 'Fichier Markdown. Vous pouvez l’ouvrir sur votre ordinateur ou le charger dans n’importe quel assistant IA.',
      downloadEn: 'Télécharger le manuel en anglais',
      englishFallback: 'anglais',
      manualVersion: 'Version {version} — {date}',
      openAria: 'Ouvrir Aide',
    },
    trustedDevices: {
      title: 'Appareils connectés',
      stay: 'Rester connecté sur cet appareil',
      stayDescription: 'Sans mot de passe pendant 12 mois, renouvelés à chaque utilisation. Seulement sur un appareil personnel.',
      iphoneHint: 'Sur iPhone et iPad, ajoutez d’abord l’app à l’écran d’accueil, puis connectez-vous depuis celle-ci.',
      unknown: 'Appareil',
      lastUsed: 'Dernière utilisation : {date}',
      disconnect: 'Déconnecter',
      disconnected: 'Appareil déconnecté. Il peut rester ouvert une heure au maximum.',
      signOutEverywhere: 'Se déconnecter de tous les appareils',
      signOutEverywhereDescription: 'Utile si vous avez perdu un téléphone. Le mot de passe sera nécessaire pour revenir.',
      failed: 'Cela n’a pas fonctionné. Vérifiez la connexion et réessayez.',
      staffNotAllowed: 'Non disponible pour les comptes de l’équipe.',
    },
    audioImport: {
      button: 'Choisir un enregistrement audio',
      tellButton: 'Utiliser un enregistrement que j’ai déjà',
      hint: 'Messages vocaux et enregistrements du téléphone, jusqu’à 2 heures. Ils deviennent un texte que vous relisez avant de le garder.',
      privacy: 'L’enregistrement est converti sur notre serveur et transformé en texte par Infomaniak, en Suisse. Nous ne conservons pas l’audio.',
      title: 'Je transforme votre enregistrement en texte',
      keepOpen: 'Un long enregistrement prend quelques minutes. Gardez cette page ouverte.',
      sending: 'Envoi de l’enregistrement : {percent} %',
      preparing: 'Préparation de l’enregistrement…',
      writing: 'J’écris les mots…',
      writingPart: 'J’écris les mots : partie {n} sur {total}',
      oneAtATime: 'Choisissez un seul enregistrement à la fois.',
      errors: {
        not_audio: 'Je ne peux pas ouvrir ce fichier. Choisissez un enregistrement audio, par exemple M4A, MP3 ou WAV.',
        too_long: 'Cet enregistrement dure plus de 2 heures. Divisez-le et importez un morceau à la fois.',
        too_big: 'Ce fichier est trop volumineux : la limite est de 300 Mo.',
        busy: 'Trop d’enregistrements sont en préparation en ce moment. Réessayez dans quelques minutes.',
        network: 'La connexion a été coupée avant l’arrivée de l’enregistrement. Vérifiez-la et choisissez à nouveau le fichier.',
        unauthorized: 'Votre session a expiré. Reconnectez-vous et choisissez à nouveau le fichier.',
        ai_off: 'Pour transformer un enregistrement en texte, activez les fonctions d’intelligence artificielle dans les Paramètres.',
        failed: 'L’enregistrement n’a pas pu être préparé. Choisissez-le à nouveau.',
      },
    },
    tell: {
      modeSimple: 'Raconter',
      modeSimpleDetail: 'Mode simplifié',
      modeExpert: 'Écrire et raconter',
      modeExpertDetail: 'Mode expert',
      modeTitle: 'Mode',
      switchToExpert: 'Passer à « Écrire et raconter »',
      backHome: 'Retour à l’accueil',
      back: 'Retour',
      locked: 'Cette histoire ne peut pas être modifiée pour le moment. La personne qui vous aide peut la vérifier dans « Écrire et raconter ».',
      aiOff: 'Pour utiliser votre voix, activez les fonctions d’IA dans les Paramètres.',
      loadFailed: 'Impossible d’ouvrir vos récits. La connexion manque peut-être.',
      saveFailed: 'Le récit n’a pas été enregistré. Vérifiez la connexion et réessayez : vos mots sont toujours là.',
      firstTitle: 'Commençons par votre enfance ?',
      firstDetail: 'Je pose une question à la fois. Vous répondez à voix haute et j’écris vos mots.',
      memorialFirstTitle: 'Commençons par son enfance ?',
      memorialFirstDetail: 'Je vous pose une question à la fois. Racontez à voix haute ce que vous savez ou ce dont vous vous souvenez, et j’écris vos mots. Si vous ne savez pas, choisissez une autre question.',
      resumeTitle: 'La dernière fois, vous me parliez de : {theme}',
      resumeDetail: 'On reprend à partir de là ?',
      allDone: 'Vous avez répondu à toutes les questions.',
      allDoneDetail: 'Merci. Vous pouvez relire vos récits quand vous voulez.',
      begin: 'Commençons',
      continue: 'Continuons',
      chooseTopic: 'Choisir un sujet',
      changeTopic: 'Changer de sujet',
      readStories: 'Relire la biographie',
      listen: 'Écouter la question',
      tell: 'Raconter',
      anotherQuestion: 'Une autre question',
      listening: 'Je vous écoute',
      paused: 'En pause',
      takeYourTime: 'Prenez votre temps. Votre voix est enregistrée sur cet appareil.',
      almostOver: 'Nous arrivons à une heure. Vous pouvez terminer et continuer avec un nouveau récit.',
      finished: 'J’ai terminé',
      pause: 'Pause',
      resume: 'Reprendre',
      writing: 'J’écris vos mots',
      writingDetail: 'Un petit instant. Votre récit est en sécurité.',
      yourWords: 'Voici vos mots',
      keep: 'C’est bien ainsi',
      addMore: 'Ajouter quelque chose',
      tellAgain: 'Le raconter à nouveau',
      redoTitle: 'Voulez-vous effacer et recommencer ?',
      redoDetail: 'Les mots que vous voyez maintenant seront perdus.',
      redoNo: 'Non, les garder',
      redoYes: 'Oui, recommencer',
      thanks: 'Merci.',
      savedDetail: 'Votre récit est dans votre biographie.',
      enoughToday: 'C’est assez pour aujourd’hui',
      themeDone: 'Vous avez répondu à tout ici.',
      themeDoneDetail: 'Les questions sur « {theme} » sont terminées. Choisissons un autre sujet ?',
      topicsTitle: 'De quoi parlons-nous ?',
      progress: '{done} sur {total}',
      otherChapter: 'Autres récits',
      openingText: 'Début',
      readTitle: 'Que voulez-vous relire ?',
      wholeBook: 'Toute la biographie',
      nextChapter: 'Chapitre suivant',
      readAloud: 'Lire à voix haute',
      stopReading: 'Arrêter',
      change: 'Modifier',
      changeTitle: 'Que voulez-vous faire ?',
      fixError: 'Corriger une erreur',
      fixAsk: 'Dites-moi ce qu’il faut changer, même plusieurs choses à la fois. Par exemple : « C’était Locarno, pas Lugano ». Ou dites la phrase comme elle doit être.',
      fixMore: 'Corriger encore',
      fixRemoved: 'Cette partie sera retirée.',
      readFailed: 'Je n’arrive pas à lire à voix haute. Vérifiez la connexion et réessayez.',
      addToAsk: 'Ajoutez ce que vous voulez.',
      retellAsk: 'Racontez-le à nouveau, à votre façon.',
      fixWorking: 'Je prépare la correction',
      fixTitle: 'Je change ainsi ?',
      fixBefore: 'Avant',
      fixAfter: 'Après',
      fixAgain: 'Je le redis',
      fixLeave: 'Laisser comme avant',
      fixNone: 'Je n’ai pas compris ce qu’il faut corriger.',
      fixFailed: 'La correction n’a pas fonctionné. Réessayez.',
      fixLimit: 'Les corrections disponibles sont épuisées. Réessayez demain.',
      fixTooLong: 'Ce texte est trop long pour être corrigé à la voix. La personne qui vous aide peut le faire dans « Écrire et raconter ».',
      textChanged: 'Ce texte a changé entre-temps. Revenez en arrière et rouvrez le chapitre.',
      textChangedDraft: 'Le texte a changé entre-temps. Si vous choisissez « C’est bien ainsi », vos mots s’ajoutent comme nouveau récit.',
      remove: 'Supprimer ce récit',
      removeConfirm: 'Supprimer ce récit de la biographie ?',
      removeNo: 'Non, le garder',
      removeYes: 'Oui, supprimer',
      textSize: 'Taille des lettres',
      sizeLarge: 'Grande',
      sizeLarger: 'Plus grande',
      sizeLargest: 'Très grande',
      contrast: 'Contraste plus fort',
      done: 'Terminé',
    },
    acceptance: {
      title: 'Nous avons mis à jour la politique de confidentialité et les Conditions',
      intro: 'Pour continuer, lisez ce qui change et acceptez.',
      points: [
        'Une biographie jamais publiée doit être terminée dans les 6 mois. Pour celles que vous avez déjà, les 6 mois commencent aujourd’hui.',
        'À l’échéance, vous choisissez : la publier pour tout le monde, la partager avec les personnes qui ont le lien, ou prendre 6 mois de plus, une seule fois. Sans choix de votre part, elle est mise en pause : vous pouvez toujours la lire et la télécharger. Nous ne la partageons et ne la supprimons jamais à votre place.',
        'Si vous signez un consentement écrit dans les Paramètres, nous pouvons conserver quelques courts extraits de votre voix. Sans votre signature, nous ne conservons rien.',
        'Nous expliquons mieux comment nous gardons les copies de sauvegarde et quelles données nous recevons des personnes qui soutiennent l’association.',
      ],
      readPrivacy: 'Lire la politique de confidentialité',
      readTerms: 'Lire les Conditions d’utilisation',
      accept: 'J’accepte',
      failed: 'Votre choix n’a pas pu être enregistré. Réessayez.',
      refuse: 'Si vous n’acceptez pas, vous pouvez toujours lire et télécharger votre biographie, ou supprimer votre compte dans les Paramètres.',
      settings: 'Ouvrir les Paramètres',
    },
    completion: {
      reminder: 'Vous avez jusqu’au {date} pour terminer votre biographie.',
      title: 'Vous avez jusqu’au {date} pour terminer votre biographie',
      body: 'Que souhaitez-vous en faire ? Nous espérons que vous la publierez : chaque vie mérite qu’on s’en souvienne. Le choix vous appartient.',
      pausedTitle: 'Votre biographie est en pause',
      pausedBody: 'Les 6 mois sont écoulés. Rien n’a été perdu ni partagé : vous pouvez toujours la lire et la télécharger. Pour continuer, choisissez quoi en faire. Nous espérons que vous la publierez : chaque vie mérite qu’on s’en souvienne.',
      publish: 'La publier pour tout le monde',
      link: 'La partager seulement avec les personnes qui ont le lien',
      extend: 'Prendre 6 mois de plus',
      help: 'Une maladie ou un deuil a interrompu votre récit ? Écrivez à support@biographylibrary.org : nous trouverons le temps qu’il vous faut.',
      extended: 'C’est fait. Vous avez maintenant jusqu’au {date}.',
      failed: 'Votre choix n’a pas pu être enregistré. Réessayez.',
      linkReady: 'C’est fait. Seules les personnes qui ont ce lien peuvent lire votre biographie :',
      copy: 'Copier le lien',
      copied: 'Lien copié',
      pausedNotice: 'Cette biographie est en pause parce que les 6 mois sont écoulés. Choisissez sur la page d’accueil comment continuer.',
    },
    supportBanner: {
      label: 'Soutenir Biography Library',
      text: 'Merci de confier vos souvenirs à cet endroit. Écrire est gratuit et le restera : si vous le pouvez, aidez-nous à sauver aussi les histoires des autres.',
      button: 'Donner ou devenir membre',
      close: 'Fermer l’invitation',
    },
    voiceClips: {
      title: 'Votre voix',
      intro: 'Si vous le souhaitez, nous pouvons conserver quelques courts extraits de votre voix avec votre histoire. C’est facultatif.',
      consentText: 'J’autorise Biography Library à conserver jusqu’à 5 courts extraits de ma voix, environ 3 minutes en tout, pris dans les enregistrements que je ferai dans l’application à partir de maintenant. Les extraits sont seulement conservés : ils ne sont ni publiés ni utilisés à d’autres fins. Je peux les réécouter, les supprimer et retirer ce consentement quand je le souhaite.',
      sign: 'Signature : prénom et nom de la personne qui parle',
      grant: 'Signer et autoriser',
      granted: 'Consentement signé par {name} le {date}.',
      empty: 'Il n’y a pas encore d’extrait. Ils seront pris dans vos prochains enregistrements.',
      clip: 'Extrait {n}',
      remove: 'Supprimer',
      revoke: 'Retirer le consentement et supprimer tous les extraits',
      revokeHint: 'Les extraits sont effacés immédiatement et ne peuvent pas être récupérés.',
      failed: 'Quelque chose n’a pas fonctionné. Réessayez.',
    },
    whatsNew: {
      title: 'Nouveautés',
      older: 'Voir les nouveautés précédentes',
      close: 'J’ai compris',
    },
    appVersion: {
      title: 'Version de l’application',
      ready: 'Une nouvelle version est prête.',
      update: 'Mettre à jour',
      later: 'Plus tard',
      latest: 'Vous avez la dernière version.',
      checking: 'Vérification en cours…',
      unknown: 'Vérification impossible pour le moment : la connexion manque peut-être.',
    },
    supportPage: {
      title: 'Soutenir Biography Library',
      lead: 'Biography Library est une association suisse à but non lucratif. Nous voulons sauver la mémoire du plus grand nombre de personnes possible.',
      inPreparation: 'Cette page est en préparation. Les dons et les adhésions en ligne ne sont pas encore ouverts.',
      donateTitle: 'Faire un don',
      donateBody: 'Les dons aident à couvrir les frais de la plateforme et de la conservation des biographies.',
      memberTitle: 'Devenir membre',
      memberBody: 'Les membres soutiennent l’association et sa mission dans la durée.',
      contact: 'Vous souhaitez déjà nous aider ? Écrivez-nous :',
    },
    supportUs: {
      meta: {
        title: 'Soutenir Biography Library',
        description: 'Devenez membre dès 49 francs par an ou faites un don. Vous nous aidez à garder gratuites des archives de récits de vie.',
      },
      hero: {
        title: 'Aidez-nous à conserver une histoire de plus',
        body: 'Raconter sa vie sur Biography Library est gratuit, et le restera. Il n\'y a pas de publicité et nous ne vendons pas de données. C\'est pourquoi nous avons besoin de personnes convaincues que chaque vie mérite qu\'on s\'en souvienne.',
        cost: 'Aujourd\'hui, avant l\'ouverture au public, faire fonctionner la plateforme coûte environ 100 francs par mois. Ce coût augmentera avec le nombre d\'histoires conservées.',
      },
      member: {
        title: 'Rejoignez Biography Library',
        intro: 'La cotisation est valable douze mois et ne se renouvelle pas automatiquement : nous vous écrirons avant l\'échéance.',
        benefits: 'Vous recevez un certificat d\'adhésion, des nouvelles du projet et le rapport annuel. Vous pouvez assister à l\'assemblée et y prendre la parole, sans droit de vote.',
      },
      standard: {
        title: 'Cotisation ordinaire',
        price: '49 francs par an',
        body: 'Aux coûts actuels, elle fait fonctionner la plateforme pendant environ un demi-mois.',
        button: 'Adhérer avec TWINT',
      },
      founding: {
        title: 'Première heure',
        price: '100 francs, jusqu\'au 31 décembre 2027',
        body: 'Pour celles et ceux qui sont là dès le début. Aux coûts actuels, elle fait fonctionner la plateforme pendant environ un mois. Si vous le souhaitez, votre nom figure sur la liste publique des membres de la première heure. Dès la deuxième année, la cotisation est de 49 francs.',
        button: 'Adhérer avec TWINT',
      },
      company: {
        title: 'Entreprises',
        price: '500 francs par an',
        body: 'Le nom de l\'entreprise figure parmi nos soutiens, jamais sur les biographies. Nos soutiens n\'ont pas accès aux données et n\'influencent pas les contenus.',
        button: 'Nous écrire',
        subject: 'Notre entreprise souhaite soutenir Biography Library',
      },
      donation: {
        title: 'Ou faites un don',
        body: 'Le montant que vous voulez, quand vous voulez. Nous suggérons 20, 50 ou 100 francs, mais chaque montant compte. Un don ne fait pas de vous un membre et ne vous engage à rien.',
        button: 'Donner avec TWINT',
      },
      bank: {
        title: 'Vous préférez un virement ?',
        body: 'Dans le motif du paiement, indiquez « Cotisation » ou « Don », et votre nom. Si vous adhérez, envoyez-nous aussi votre nom, votre adresse et votre e-mail pour que nous puissions confirmer votre adhésion.',
        recipient: 'Bénéficiaire',
        iban: 'IBAN',
        bic: 'BIC, pour les virements depuis l\'étranger',
        copy: 'Copier l\'IBAN',
        copied: 'IBAN copié',
        email: 'Envoyer vos données d\'adhésion',
        subject: 'Adhésion à Biography Library',
      },
      faq: {
        title: 'Questions fréquentes',
        items: [
          {
            q: 'Dois-je payer pour écrire mon histoire ?',
            a: 'Non. Les personnes qui racontent leur histoire ne paient pas, et personne ne vous demandera d\'argent pendant que vous écrivez.',
          },
          {
            q: 'Comment utilisez-vous l\'argent ?',
            a: 'Pour la plateforme, la sécurité, la conservation des biographies et l\'aide aux personnes qui les racontent. Nous publierons chaque année nos comptes et un rapport d\'activité.',
          },
          {
            q: 'Mon versement est-il déductible des impôts ?',
            a: 'Pas encore. Nous demanderons au Canton du Tessin l\'exonération fiscale pour utilité publique. Quand la situation changera, nous l\'indiquerons ici.',
          },
          {
            q: 'Quand est-ce que je deviens membre ?',
            a: 'Quand le comité confirme votre adhésion. Nous vous écrirons. Si nous ne pouvions pas l\'accepter, nous vous rembourserions la cotisation.',
          },
        ],
      },
      other: {
        title: 'Vous pouvez aussi nous aider sans argent',
        body: 'Nous cherchons des personnes pour accompagner celles et ceux qui racontent, relire des textes dans leur langue ou nous mettre en contact avec des bibliothèques, des communes et des maisons de retraite.',
        button: 'Devenir bénévole',
      },
    },
    creditsPage: {
      orgHeading: 'Association',
      nameLabel: 'Dénomination',
      legalName: 'Association Biography Library',
      legalFormLabel: 'Forme juridique',
      legalForm:
        'Association suisse à but non lucratif, constituée conformément aux articles 60 et suivants du Code civil suisse.',
      seatLabel: 'Siège',
      seat: 'Lugano, Tessin, Suisse',
      emailLabel: 'E-mail',
      websiteLabel: 'Site web',
      codeLabel: 'Code source',
      licenseLabel: 'Licence du logiciel',
      lawLabel: 'Droit applicable',
      law: 'Droit suisse (Code civil, Code des obligations, nLPD, Code pénal).',
      courtsLabel: 'For compétent',
      courts: 'Tribunaux de Lugano, Tessin, Suisse.',
      presidentLabel: 'Président',
      president: 'Claudio Brignole',
      uidLabel: 'Numéro IDE',
      uid: 'CHE-416.014.530',
      registerLabel: 'Registre du commerce',
      register: 'Canton du Tessin',
      zefixLabel: 'Fiche Zefix',
      umHeading: 'Année de la Mémoire Universelle',
    },
    umId: {
      label: 'Identifiant permanent',
      yearWord: 'An',
      exists: 'Cet identifiant existe.',
      issuedOn: '\u00c9mis le {date}.',
      contentUnavailable: 'Le contenu n\u2019est pas disponible.',
      notFound: 'Cet identifiant n\u2019a jamais \u00e9t\u00e9 \u00e9mis.',
      invalid: 'Cette cha\u00eene n\u2019est pas un identifiant UM valide.',
      unsupportedScript:
        'L\u2019export PDF n\u2019est pas encore disponible pour cette \u00e9criture. Utilisez l\u2019export texte.',
      creditsTitle: 'Année de la Mémoire Universelle',
      creditsLead:
        'Biography Library compte les années de l\'archive à partir de 2026 comme An 0 de la Mémoire Universelle (UM).',
      creditsBody:
        'L\'année UM apparaît sur les dates de publication, les crédits, le colophon PDF et le pied de page du site. Elle n\'est jamais utilisée pour les dates de vie des personnes.',
      metadataCc0:
        'Les métadonnées factuelles de chaque fiche (nom, dates, lieux, coordonnées, identifiants et la structure du formulaire) sont dédiées au domaine public sous CC0, quelle que soit la licence de contenu choisie par l\'auteur.',
    },
    permanence: {
      title: 'Qui était cette personne',
      titleSelf: 'Mes données',
      why: 'Ces détails ne sont pas de la paperasse. C\'est ce qui permettra à quelqu\'un dans mille ans de comprendre qui était cette personne.',
      whySelf: 'Ces détails ne sont pas de la paperasse. C\'est ce qui permettra à quelqu\'un dans mille ans de comprendre qui tu es.',
      nameAsWritten: 'Nom tel qu\'écrit',
      nameAsWrittenSelf: 'Mon nom tel que je l\'écris',
      nameHint: 'Écris le nom comme la personne l\'écrivait ou était connue. Ne le réordonne pas.',
      nameHintSelf: 'Écris ton nom comme tu l\'écris. Ne le réordonne pas.',
      nameRequired: 'Un nom est obligatoire.',
      romanized: 'Nom romanisé (facultatif)',
      romanizationSystem: 'Système de romanisation',
      romanizationSystemHint: 'ex. Pinyin, Hepburn',
      birth: 'Naissance',
      death: 'Décès',
      datePrecision: 'Quelle est la précision de la date?',
      dateUnknown: 'Je ne sais pas',
      dateExactDay: 'Jour exact',
      dateMonthYear: 'Mois et année (jour inconnu)',
      dateYearOnly: 'Année seulement',
      dateApprox: 'Vers cette année',
      dateDecade: 'Cette décennie',
      year: 'Année',
      month: 'Mois',
      day: 'Jour',
      dateAsGiven: 'Comme tu la connais (facultatif)',
      dateAsGivenHint: 'ex. printemps 1948, vers 1893',
      place: 'Lieu',
      birthPlace: 'Lieu de naissance',
      deathPlace: 'Lieu de décès',
      placesTitle: 'Autres lieux',
      placesHint: 'Le lieu de naissance est au-dessus. Ajoute les autres endroits où cette personne a vécu.',
      placesHintSelf: 'Le lieu de naissance est au-dessus. Ajoute les autres endroits où tu as vécu.',
      addPlace: 'Ajouter un lieu',
      removePlace: 'Retirer ce lieu',
      placePlaceholder: 'Commence à taper un lieu',
      placeHint: 'Choisis une localité dans la liste. Nous ne demandons jamais une adresse ni des coordonnées.',
      clear: 'Effacer',
      howDoYouKnow: 'Comment le sais-tu?',
      assertedSelf: 'La personne elle-même',
      assertedFamily: 'Un proche',
      assertedDocument: 'Un document',
      assertedInstitution: 'Une institution',
      assertedUnknown: 'Je ne suis pas sûr',
      sourceNote: 'Une courte note (facultatif)',
      sourceNoteHint: 'ex. acte de naissance conservé par la famille',
      confidence: 'À quel point es-tu sûr?',
      confidenceCertain: 'Certain',
      confidenceProbable: 'Probable',
      confidenceUncertain: 'Incertain',
      confidenceUnknown: 'Inconnu',
      save: 'Enregistrer ces détails',
      saved: 'Détails enregistrés',
      loading: 'Chargement…',
      relationsTitle: 'Personnes liées à cette vie',
      relationsTitleSelf: 'Personnes liées à moi',
      relationsHint:
        'Écris la relation avec tes mots. Le type court n\'est qu\'un indice pour l\'archive.',
      addRelation: 'Ajouter une personne',
      removeRelation: 'Retirer',
      relationKind: 'Type (indicatif)',
      relationLabel: 'Comment tu nommes cette relation',
      relationLabelHint: 'ex. oncle maternel, sœur aînée',
      relatedName: 'Leur nom tel qu\'écrit',
      relatedUmId: 'Leur identifiant UM (facultatif)',
      relationParent: 'Parent',
      relationChild: 'Enfant',
      relationSibling: 'Frère/sœur',
      relationSpouse: 'Conjoint',
      relationOther: 'Autre',
    },
    rightsChoice: {
      title: 'Qui peut utiliser ton histoire',
      intro: 'Ton histoire reste la tienne. Toujours. Ici tu choisis une seule chose: ce que les autres peuvent en faire.',
      scopeNote:
        'Cela compte seulement si ton histoire est publique. Si tu l\'as gardée privée, ou seulement pour ta famille, personne d\'autre ne la voit.',
      optionByNcSaTitle: 'Choix 1. Personne ne gagne d\'argent (recommandé)',
      optionByNcSaBody:
        'Les autres peuvent la lire. Ils peuvent la copier et la faire lire à d\'autres. Ils doivent toujours dire qu\'elle est à toi. Personne ne peut l\'utiliser pour gagner de l\'argent.',
      optionBySaTitle: 'Choix 2. Ouverte à tous',
      optionBySaBody:
        'Les autres peuvent la lire. Ils peuvent la copier et la faire lire à d\'autres. Ils doivent toujours dire qu\'elle est à toi. Ceux qui gagnent de l\'argent peuvent l\'utiliser aussi. Un journal, ou un livre. Ainsi ton histoire peut arriver sur Wikipédia et dans les grandes bibliothèques.',
      ifUnsure: 'Si tu ne sais pas quoi choisir, choisis le premier. C\'est celui qui protège le plus.',
      changeMind:
        'Peux-tu changer d\'avis? Oui, mais dans un seul sens. Du premier tu peux passer au deuxième quand tu veux. Du deuxième on ne revient pas en arrière, parce que celui qui l\'a déjà copiée peut la garder.',
      nameStays: 'Dans tous les cas, ton nom reste sur ton histoire. Toujours.',
      legalDetails: 'Tu veux les détails juridiques?',
      confirm: 'Confirmer et rendre public',
      cancel: 'Annuler',
      currentLicense: 'Licence de cette histoire publique',
      upgradeButton: 'L\'ouvrir à tous',
      upgradeTitle: 'Ouvrir ton histoire à tous?',
      upgradeBody:
        'Du premier tu peux passer au deuxième quand tu veux. Du deuxième on ne revient pas en arrière, parce que celui qui l\'a déjà copiée peut la garder.',
      upgradeConfirm: 'Oui, l\'ouvrir à tous',
    },
    welcome: {
      title: 'Bienvenue dans Biography Library',
      subtitle: 'Veuillez s\u00e9lectionner votre langue pr\u00e9f\u00e9r\u00e9e',
      selectLanguage: 'S\u00e9lectionner la Langue',
      continue: 'Continuer',
    },
    toast: {
      biographySaved: 'Biographie enregistr\u00e9e avec succ\u00e8s',
      biographyCreated: 'Biographie cr\u00e9\u00e9e avec succ\u00e8s',
      biographyDeleted: 'Biographie supprim\u00e9e avec succ\u00e8s',
      pdfExported: 'PDF export\u00e9 avec succ\u00e8s',
      linkCopied: 'Lien copi\u00e9 dans le presse-papiers',
      error: 'Une erreur s\'est produite',
      tooManyRequests: 'Trop de tentatives. Attendez une minute et r\u00e9essayez.',
      requestFailed: 'Une erreur s\'est produite. Veuillez r\u00e9essayer.',
    },
    coach: {
      greeting: 'Bon retour',
      goodMorning: 'Bonjour',
      goodAfternoon: 'Bon après-midi',
      goodEvening: 'Bonsoir',
      wordsWritten: 'mots écrits',
      inSections: 'dans {count} sections',
      progressComplete: 'terminé',
      lastActivity: 'Dernière activité',
      daysAgo: 'il y a {count} jours',
      today: 'aujourd\'hui',
      yesterday: 'hier',
      readyWhenYouAre: 'Je suis là quand vous êtes prêt à continuer',
      almostDone: 'Vous avez presque terminé {section}! Voulez-vous la finir?',
      wantToFinish: 'Voulez-vous la finir?',
      readyToStart: 'Prêt à commencer? Je vais vous guider dans votre première histoire.',
      guideFirstStory: 'Je vais vous guider dans votre première histoire.',
      conversationPending: 'Vous avez une session en cours. Continuer?',
      continueConversation: 'Continuer',
      continueWriting: 'Continuez où vous vous êtes arrêté',
      startNewSection: 'Commencer une nouvelle section',
      quickSession: 'Session rapide (5 min)',
      firstHundredWords: 'Premiers 100 mots',
      firstSectionComplete: 'Première section terminée',
      biographyComplete: 'Biographie terminée',
      dailyPrompt: 'Suggestion du jour',
      of: 'de',
      sections: 'sections',
      pendingReminders: 'Rappels en Attente',
      viewAllReminders: 'Voir Tous les Rappels',
    },
    accessibility: {
      uiFontSize: 'Taille de Police UI',
      editorFontSize: 'Taille de Police Éditeur',
      small: 'S',
      normal: 'M',
      large: 'L',
      extraLarge: 'XL',
    },
    biographyType: {
      title: 'Créer une Nouvelle Biographie',
      subtitle: 'Choisissez le type de biographie que vous souhaitez créer',
      autobiography: 'Mon Autobiographie',
      autobiographyDescription: 'Écrivez votre propre histoire de vie. Partagez vos souvenirs, expériences et votre héritage.',
      autobiographyButton: 'Commencer Mon Histoire',
      mostPopular: 'Le plus populaire',
      deceased: 'Biographie d\'une Personne Décédée',
      deceasedDescription: 'Honorez la mémoire d\'un être cher qui est décédé.',
      deceasedButton: 'Créer un Mémorial',
      warningTitle: 'Important: Vous NE POUVEZ PAS créer de biographies de:',
      warningLine1: 'Personnes vivantes (autres que vous-même)',
      warningLine2: 'Mineurs (moins de 18 ans)',
      warningLine3: 'Toute personne dont vous ne pouvez pas prouver le décès',
      warningLine4: 'Les violations entraîneront la fermeture du compte.',
    },
    declaration: {
      stepIndicator: 'Étape 1 sur 3 : Déclaration et Consentement',
      title: 'Créer Votre Autobiographie',
      subtitle: 'Avant de commencer, veuillez confirmer ce qui suit :',
      checkbox1: 'Je confirme que j\'écris ma propre autobiographie et que les informations que je fournis sur mon identité (nom, prénom, date de naissance) sont véridiques.',
      checkbox1Helper: 'Vous êtes légalement responsable de l\'exactitude de ces informations.',
      checkbox2: 'Je confirme que j\'ai au moins 18 ans.',
      checkbox3: 'J\'ai lu et j\'accepte les {terms} et la {privacy}.',
      checkbox3TermsLink: 'Conditions d\'Utilisation',
      checkbox3PrivacyLink: 'Politique de Confidentialité',
      checkbox4: 'Je comprends que je suis seul responsable du contenu que je publie et que je dois respecter les droits des personnes vivantes que je pourrais mentionner.',
      checkbox4Helper: 'Vous ne pouvez pas inclure de données sensibles sur des personnes vivantes sans leur consentement.',
      infoTitle: 'Informations Importantes',
      canWriteTitle: 'Ce que vous pouvez écrire :',
      canWriteLine1: 'Vos expériences de vie et souvenirs',
      canWriteLine2: 'Mentions générales de membres de la famille (noms et relations uniquement)',
      canWriteLine3: 'Événements historiques auxquels vous avez assisté',
      cannotWriteTitle: 'Ce que vous NE POUVEZ PAS écrire sans consentement :',
      cannotWriteLine1: 'Données de santé sensibles sur des personnes vivantes',
      cannotWriteLine2: 'Orientation sexuelle d\'autrui',
      cannotWriteLine3: 'Procédures judiciaires/pénales impliquant d\'autres personnes',
      cannotWriteLine4: 'Informations financières privées d\'autrui',
      acceptButton: 'Accepter et Continuer',
    },
    deceasedDeclaration: {
      stepIndicator: 'Étape 1 sur 3 : Déclaration et Consentement',
      title: 'Créer une Biographie d\'une Personne Décédée',
      subtitle: 'Avant de commencer, veuillez confirmer ce qui suit :',
      reviewPeriodTitle: 'Publication et signalements',
      reviewPeriodText:
        'Une fois publi\u00e9e, la biographie comm\u00e9morative est visible selon la visibilit\u00e9 choisie (priv\u00e9e, lien uniquement ou publique). Tout lecteur peut signaler un probl\u00e8me ; notre \u00e9quipe de mod\u00e9ration examine les signalements et peut intervenir si n\u00e9cessaire.',
      checkbox1: 'Je déclare sous ma responsabilité civile et pénale que la personne dont j\'écris la biographie est décédée.',
      checkbox1Helper: 'Les fausses déclarations peuvent être poursuivies en vertu du Code pénal suisse Art. 179decies (fraude à l\'identité).',
      checkbox2: 'Je confirme que les informations que je publierai sont véridiques ou clairement indiquées comme mon interprétation personnelle.',
      checkbox2Helper: 'Les déclarations fausses ou diffamatoires peuvent entraîner des actions en justice de la part de la famille du défunt.',
      checkbox3: 'Je comprends que je dois respecter les droits des personnes vivantes que je pourrais mentionner et ne peux pas inclure de données sensibles les concernant sans leur consentement.',
      checkbox3Helper: 'Cela inclut les données de santé, l\'orientation sexuelle, les procédures judiciaires et les informations financières privées.',
      checkbox4: 'Je comprends que Biography Library peut demander une preuve de décès (certificat de décès ou documentation équivalente) si cette biographie est signalée.',
      checkbox4Helper: 'Le défaut de fournir une preuve entraînera la suppression de la biographie et la fermeture potentielle du compte.',
      checkbox5: 'J\'ai lu et j\'accepte les {terms} et la {privacy}.',
      checkbox5TermsLink: 'Conditions d\'Utilisation',
      checkbox5PrivacyLink: 'Politique de Confidentialité',
      perspectivesTitle: 'Perspectives Multiples',
      perspectivesText: 'D\'autres membres de la famille ou connaissances peuvent créer des biographies supplémentaires de la même personne. Chaque biographie reflète la perspective de l\'auteur et contribue à une image plus complète. Si vous trouvez une autre biographie de cette personne, vous pouvez :',
      perspectivesBullet1: 'Lier votre biographie à la leur',
      perspectivesBullet2: 'Ajouter des commentaires ou des souvenirs',
      perspectivesBullet3: 'Contacter l\'autre auteur pour collaborer',
      legalWarningTitle: 'Avertissement Légal : Diffamation',
      legalWarningText: 'Même si le défunt n\'a pas de droits à la protection des données, faire des déclarations fausses ou diffamatoires peut entraîner :',
      legalWarningBullet1: 'Des poursuites civiles par la famille pour atteinte à leur honneur',
      legalWarningBullet2: 'Des poursuites pénales en vertu du droit suisse (Art. 173-177 CP)',
      legalWarningBullet3: 'La suppression immédiate de la biographie et la fermeture du compte',
      acceptButton: 'Accepter et Continuer',
    },
    importDialog: {
      title: 'Importer du texte dans la section "{sectionName}"',
      titleFreeflow: 'Importer du texte ou un audio',
      titleWithSection: 'Importer du texte dans {sectionName}',
      titleNoSection: 'Importer du texte dans la section',
      description: 'Téléchargez un fichier ou collez le texte à importer',
      dragFile: 'Glissez un fichier ici ou cliquez pour sélectionner',
      dragFileHint: 'Format supporté : .txt (max 5MB)',
      formats: 'Formats : .txt, .docx, .rtf (max 5 Mo) et PDF avec texte sélectionnable (max 30 Mo)',
      selectFile: 'Sélectionner un Fichier',
      or: 'ou',
      pasteLabel: 'Coller le texte directement',
      pastePlaceholder: 'Collez le texte à importer ici...',
      analyzeText: 'Analyser le Texte',
      preview: 'Aperçu :',
      sectionsFound: 'J\'ai trouvé {count} sections dans le fichier. Voulez-vous les importer automatiquement ?',
      autoImport: 'J\'ai trouvé {count} sections',
      singleSectionNotice: 'Ce texte sera importé uniquement dans {sectionName}. Pour importer plusieurs sections, utilisez des marqueurs dans le fichier (## Titre de Section).',
      useMarkers: 'Pour importer plusieurs sections, utilisez des marqueurs dans le fichier (## Titre de Section).',
      replaceExisting: 'Remplacer le contenu existant',
      aiDetectPrompt: 'Laissez l\'IA analyser le texte et suggérer automatiquement les sections appropriées',
      detectSections: 'Détecter les Sections',
      back: 'Retour',
      import: 'Importer',
      fileReadError: 'Erreur lors de la lecture du fichier',
      pasteTextFirst: 'Collez du texte avant de continuer',
      textAnalysisError: 'Erreur lors de l\'analyse du texte',
      aiAuthRequired: 'Vous devez être authentifié pour utiliser l\'IA',
      aiNoSections: 'L\'IA n\'a pas pu détecter de sections dans le texte',
      aiDetectionError: 'Erreur lors de la détection automatique des sections',
      multiImportUnavailable: 'Importation de plusieurs sections non disponible',
      loading: 'Chargement...',
      fileTooLarge: 'Fichier trop volumineux. Taille maximale : 5 Mo',
      pdfTooLarge: 'Le PDF est trop volumineux. Taille maximale : 30 Mo',
      pdfPhoto: 'Ce PDF est une photographie des pages : le texte ne peut pas être sélectionné. Il faut le fichier Word, ou un PDF dont le texte se copie. L\'écriture manuscrite et les scans ne sont pas lus.',
      pdfOneAtATime: 'Importez un seul PDF à la fois.',
      keepCoverQuestion: 'Voulez-vous garder la couverture originale ?',
      keepCoverYes: 'Oui, la garder',
      keepCoverNo: 'Non, seulement le texte',
      pdfInsidePhoto: 'Les pages intérieures n\'ont pas de texte sélectionnable. Si vous gardez la couverture, le récit n\'entre pas dans la page.',
      docUnsupported: 'Format .doc non pris en charge. Convertissez en .docx ou .txt',
      formatUnsupported: 'Format non pris en charge. Utilisez .txt, .docx ou .rtf',
      tooManyFiles: 'Trop de fichiers. Maximum 10 par importation',
      filesQueued: '{count} fichier(s) prêt(s) à importer',
      tablesFlattenedNotice:
        'Le tabelle non sono supportate e sono state trasformate in testo.',
      imagesIgnoredNotice:
        'Le immagini nel testo sono state ignorate: le foto si caricano dal sistema delle foto.',
    },
    importMapping: {
      title: 'Associer les chapitres aux sections',
      description: 'Vérifiez comment les chapitres importés seront placés dans les sections de la biographie.',
      suggestAi: 'Suggérer avec l\'IA',
      aiError: 'Échec de la suggestion IA. Choisissez une section manuellement.',
      sourceAi: 'Suggéré par l\'IA',
      sourceTitle: 'Correspondance titre',
      sourceManual: 'Manuel',
      confidenceHigh: 'Haute confiance',
      confidenceMedium: 'Confiance moyenne',
      confidenceLow: 'Faible confiance',
      skipBlock: 'Ignorer',
      confirmImport: 'Confirmer l\'importation',
      reviewRequired: 'Certains blocs ont une faible confiance. Vérifiez avant d\'importer.',
      untitledBlock: 'Bloc sans titre',
    },
    notesAndTodos: {
      title: 'Notes et Rappels',
      recordAudio: 'Enregistrer audio',
      importText: 'Importer texte ou audio',
      exportText: 'Exporter PDF ou texte',
      notesTab: 'Notes',
      todosTab: 'À Faire',
      addNotePlaceholder: 'Ajouter une note pour cette section... (max 500 caractères)',
      addNote: 'Ajouter une Note',
      noNotes: 'Aucune note pour cette section',
      editNote: 'Modifier',
      deleteNote: 'Supprimer',
      cancel: 'Annuler',
      save: 'Enregistrer',
      createdAt: 'à',
      addTodoDescription: 'Description du rappel...',
      priorityLow: 'Priorité Basse',
      priorityMedium: 'Priorité Moyenne',
      priorityHigh: 'Priorité Haute',
      dueDate: 'Date d\'échéance',
      clearDueDate: 'Retirer la date d\'échéance',
      removeDueDate: 'Retirer la date',
      addTodo: 'Ajouter',
      filterAll: 'Tous',
      filterPending: 'À faire',
      filterCompleted: 'Terminés',
      noTodos: 'Aucun rappel',
      noCompletedTodos: 'Aucun rappel terminé',
      loadingNotes: 'Chargement des notes...',
      noNotesYet: 'Aucune note encore',
      noPendingItems: 'Aucun élément en attente',
      editTodo: 'Modifier',
      deleteTodo: 'Supprimer',
      confirmDelete: 'Confirmer la suppression',
      confirmDeleteNote: 'Supprimer cette note ? Cette action est irréversible.',
      confirmDeleteTodo: 'Supprimer ce rappel ? Cette action est irréversible.',
      sortBy: 'Trier par',
      sortByDate: 'Date d\'ajout',
      sortByPriority: 'Priorité',
      sortByDueDate: 'Date d\'échéance',
      globalTitle: 'Notes et Rappels',
      notesAndTodosMenuItem: 'Notes et Rappels',
    },
    aiReview: {
      title: 'Révision IA de la Section',
      original: 'Original :',
      suggestion: 'Suggestion :',
      selected: 'Sélectionné',
      select: 'Sélectionner',
      ignore: 'Ignorer',
      narrativeLabel: 'Narratif',
      narrativeDesc: 'Style narratif avec des descriptions vivantes',
      formalLabel: 'Formel',
      formalDesc: 'Ton professionnel et soigné',
      intimateLabel: 'Intime',
      intimateDesc: 'Chaleureux et personnel, comme une lettre',
      generating: 'Génération...',
      generate: 'Générer',
      applying: 'Application...',
      wordCount: 'Nombre de Mots',
      characterCount: 'Nombre de Caractères',
      sentences: 'Phrases',
      paragraphs: 'Paragraphes',
      close: 'Fermer',
    },
    deleteDialog: {
      deleteBiographyLink: 'Supprimer la biographie',
      deleteAccountLink: 'Supprimer mon compte',
      bioModal1Title: 'Supprimer la Biographie ?',
      bioModal1Message: 'Êtes-vous sûr de vouloir supprimer cette biographie ? Cette action ne peut pas être annulée.',
      bioModal2Title: 'Confirmation Finale',
      bioModal2Message: "C'est votre dernière chance. Une fois supprimée, cette biographie et tout son contenu seront définitivement supprimés de nos serveurs. Nous ne pourrons pas les récupérer.",
      checkboxIrreversible: 'Je comprends que cette action est irréversible',
      bioConfirmWord: 'SUPPRIMER',
      bioInputPlaceholder: 'Tapez SUPPRIMER pour confirmer',
      accountModal1Title: 'Supprimer Votre Compte ?',
      accountModal1Message: 'La suppression de votre compte supprimera définitivement toutes vos biographies, données et profil. Cette action ne peut pas être annulée.',
      bioCount: 'Vous avez {count} biographie(s) qui seront supprimée(s)',
      accountModal2Title: 'Suppression Permanente du Compte',
      accountModal2Message: 'Cette action est irréversible. Une fois votre compte supprimé :\n• Toutes vos biographies seront définitivement supprimées\n• Votre profil et vos données seront supprimés\n• Vous ne pourrez récupérer aucune information\n• Cette action est conforme aux lois suisses sur la protection des données (LPD/RGPD droit à l\'effacement)',
      checkboxAllData: 'Je comprends que toutes mes données seront définitivement supprimées',
      accountConfirmWord: 'SUPPRIMER MON COMPTE',
      accountInputPlaceholder: 'Tapez SUPPRIMER MON COMPTE pour confirmer',
      buttonCancel: 'Annuler',
      buttonContinue: 'Continuer',
      buttonDeleteBio: 'Supprimer Définitivement',
      buttonDeleteAccount: 'Supprimer le Compte Définitivement',
      successToastBio: 'Votre biographie a été supprimée.',
      errorDeleteBio: 'Échec de la suppression de la biographie. Veuillez réessayer.',
      successMessageAccount: 'Votre compte a été supprimé',
    },
    aiUsage: {
      dailyLimit: '40 actions/jour',
      weeklyLimit: '150 actions/semaine',
      dailyLimitReached: 'Limite quotidienne IA atteinte',
      weeklyLimitReached: 'Limite hebdomadaire IA atteinte',
      dailyLimitDetail: 'Vous avez utilisé vos 40 actions IA pour aujourd\'hui. La limite se réinitialise à minuit UTC.',
      weeklyLimitDetail: 'Vous avez utilisé vos 150 actions IA pour cette semaine. La limite se réinitialise le lundi.',
      resetsAt: 'Réinitialisation à',
      today: 'Aujourd\'hui',
      thisWeek: 'Cette semaine',
      usageIndicatorTitle: 'Utilisation IA',
      unlimited: 'Illimité',
    },
    photos: {
      panelTitle: 'Photos',
      counter: '{count}/{max} photos',
      uploadButton: 'Télécharger une photo',
      captionPlaceholder: 'Ajouter une légende...',
      layoutLabel: 'Mise en page',
      layoutFullPage: 'Pleine page',
      layoutCover: 'Couverture',
      layoutTwoVertical: 'Deux photos — empilées',
      layoutTwoHorizontal: 'Deux photos — empilées (paire)',
      layoutThreeMixed: 'Trois photos — large en haut, deux en bas',
      coverCompositeTitle: 'Photo de couverture (carte titre)',
      customA5CoverLabel: 'Couverture personnalisée B5 (176×250 mm)',
      customA5CoverHint:
        'Téléchargez une image déjà mise en page au format B5 (176×250 mm, 300 dpi recommandés). Si les proportions diffèrent, l’image apparaît entière sur un fond beige.',
      galleryPhotosHeading: 'Galerie photos',
      deleteButton: 'Supprimer la photo',
      deleteConfirmTitle: 'Supprimer la photo',
      deleteConfirmMessage: 'Êtes-vous sûr de vouloir supprimer cette photo ? Cette action est irréversible.',
      uploadProgress: 'Téléchargement...',
      fileTooLarge: 'Fichier trop volumineux. La taille maximale est de 20 Mo.',
      invalidFileType: 'Type de fichier invalide. Veuillez télécharger une image JPG, PNG ou WEBP.',
      uploadError: 'Échec du téléchargement. Veuillez réessayer.',
      heicUnsupported: 'Le format HEIC n\'est pas pris en charge. Enregistrez la photo en JPEG et réessayez.',
      fileCorrupt: 'Le fichier est endommagé ou n\'est pas une image lisible. Essayez avec une autre photo.',
      tooManyPixels: 'L\'image est trop grande (trop de pixels). Réduisez sa résolution et réessayez.',
      photosLocked: 'Dans son état actuel, la biographie ne peut plus être modifiée : il n\'est pas possible d\'ajouter des photos.',
      limitReached: 'Vous avez atteint le maximum de {max} photos par biographie.',
      deleteError: 'Échec de la suppression. Veuillez réessayer.',
      viewGrid: 'Vue miniatures',
      viewDetail: 'Vue détaillée',
      gridEditHint: 'Glissez pour réordonner. Cliquez sur une photo pour la légende et la mise en page.',
      editionCaptionsTitle: 'Légendes des photos',
      editionCaptionsProgress: 'Traduites {n} sur {m} légendes de l\'original',
      editionCaptionsRule:
        'Une photo sans légende traduite apparaît sans légende : celle de l\'original n\'est jamais utilisée à sa place.',
      editionCaptionsOriginalPrefix: 'Original :',
      editionCaptionsOriginalEmpty: 'L\'original n\'a pas de légende',
      editionCaptionsPlaceholder: 'Légende en {language}',
      editionCaptionsSaved: 'Enregistré',
      editionCaptionsSaveFailed: 'Non enregistré, réessayez',
      editionCaptionsLocked: 'La traduction n\'est plus modifiable dans cet état',
      editionCaptionsEmpty: 'L\'original n\'a pas encore de photos de galerie.',
      editionCaptionsLoading: 'Chargement des photos…',
      editionCaptionsLanguageFallback: 'cette langue',
      editionCaptionsReadOnly: 'Les légendes ne peuvent pas être modifiées dans l\'état actuel de cette traduction.',
      editionCaptionsCoverTitle: 'Couverture',
      editionCaptionsCoverNote:
        'C\'est la couverture de l\'original : elle reste la même dans la traduction et n\'a pas de légende',
    },
    admin: {
      freezeBiography: 'Geler la biographie',
      freezeConfirmTitle: 'Geler cette biographie ?',
      freezeConfirmMessage: 'Cette action rendra la biographie entièrement en lecture seule pour l\'auteur. Elle ne peut pas être annulée depuis l\'éditeur.',
      freezing: 'Gel en cours...',
      frozenBannerTitle: 'Cette biographie a été gelée',
      frozenBannerMessage: 'Cette biographie est en lecture seule et ne peut pas être modifiée.',
      usersSupporterAdd: 'Marquer comme soutien',
      usersSupporterRemove: 'Retirer la marque de soutien',
      usersSupporter: 'Soutien',
      bioActionExtendDeadline: 'Accorder 6 mois de plus',
      bioDueDate: 'À terminer avant le',
      moderationTitle: 'Modération',
      moderationSubtitle: 'Signalements utilisateurs et contenus signal\u00e9s — pour la r\u00e9vision IA de l\u2019auteur, voir R\u00e9vision',
      emailReportOpen: 'Ouvrir un dossier depuis un e-mail',
      emailReportTitle: 'Signalement reçu par e-mail',
      emailReportBiographyId: 'Identifiant de la fiche',
      emailReportName: 'Nom de la personne qui a écrit',
      emailReportEmail: 'E-mail de la personne qui a écrit',
      emailReportDescription: 'Ce qu’elle a écrit',
      emailReportSubmit: 'Ouvrir le dossier',
      emailReportSuccess: 'Dossier ouvert',
      emailReportError: 'Impossible d’ouvrir le dossier',
      moderationUnassignedBadge: 'non assignés',
      filterStatus: 'Statut',
      filterType: 'Type',
      filterSort: 'Trier',
      filterAll: 'Tous',
      statusUnassigned: 'Non assigné',
      statusAssigned: 'Assigné',
      statusInReview: 'En révision',
      statusDecided: 'Décidé',
      sortNewest: 'Plus récents',
      sortOldest: 'Plus anciens',
      typeLevel1: 'Niveau 1 – Bloqué',
      typeLevel2: 'Niveau 2 – Révision',
      typeLevel3: 'Niveau 3 – Avertissement',
      typeUserReport: 'Signalement utilisateur',
      typeLivingPerson: 'Personne vivante',
      typeRightToOblivion: 'Droit à l\'oubli',
      typeImpersonation: 'Usurpation d\'identité',
      typeCopyright: 'Droits d\'auteur',
      typeOther: 'Autre',
      typeIllegalContent: 'Contenu illégal',
      typeSensitivePersonalData: 'Données personnelles sensibles',
      typeDefamation: 'Diffamation',
      colDate: 'Date',
      colType: 'Type',
      colBiography: 'Biographie',
      colStatus: 'Statut',
      colAiSummary: 'Résumé IA',
      colActions: 'Actions',
      actionOpen: 'Ouvrir',
      noReports: 'Aucun signalement trouvé.',
      loadingReports: 'Chargement des signalements…',
      errorLoading: 'Impossible de charger les signalements.',
      unknownBiography: 'Biographie sans titre',
      unknownAuthor: 'Auteur inconnu',
      aiNoSummary: 'Aucun résumé disponible',
      panelBiographyInfo: 'Biographie',
      panelReportInfo: 'Détails du signalement',
      panelActions: 'Actions du modérateur',
      panelInternalNotes: 'Notes internes',
      viewBiography: 'Voir la biographie',
      biographyStatus: 'Statut',
      aiViolationLevel: 'Niveau de violation IA',
      aiSummaryFull: 'Résumé de l\'analyse IA',
      flaggedPassages: 'Passages signalés',
      flaggedPassageReason: 'Raison',
      flaggedPassageLevel: 'Niveau',
      reporterEmail: 'Signalé par',
      reporterReason: 'Catégorie de raison',
      reporterDetails: 'Détails',
      userReportDetails: 'Détail du signalement',
      noReportDescription: 'Aucun détail supplémentaire.',
      reportedAt: 'Signalé le',
      noFlaggedPassages: 'Aucun passage signalé.',
      reportLockedByOther: 'Ce signalement est en cours de révision par {name}.',
      reportLockedByOtherFallback: 'un autre modérateur',
      moderationConflictError: 'Un autre modérateur a soumis une décision pendant votre révision. Veuillez recharger.',
      moderationActionError: 'Impossible de terminer l\'action de modération.',
      moderationReaderReportHint: 'Les signalements lecteurs ne dépublient pas la biographie. Elle reste visible jusqu\'à ce que vous la geliez ou la supprimiez.',
      dismissReportKeepPublished: 'Classer le signalement (rester publiée)',
      confirmDismissReport: 'Classer ce signalement ?',
      confirmDismissReportDetail: 'La biographie reste publiée. L\'auteur ne sera pas notifié.',
      notifyReportDismissed: 'Un signalement sur votre biographie a été examiné et classé.',
      freezeAndNotifyAuthor: 'Geler et notifier l\'auteur',
      confirmFreezeAndNotify: 'Geler et notifier l\'auteur ?',
      confirmFreezeAndNotifyDetail: 'La biographie reste publiée mais devient en lecture seule pour l\'auteur. Votre message sera envoyé.',
      confirmRequestRevision: 'Demander une révision à l’auteur',
      confirmRequestRevisionDetail: 'La fiche quitte le catalogue public. L’auteur a 30 jours pour renvoyer le texte. Elle ne redevient pas visible pendant ce délai.',
      appealUphold: 'Accueillir le recours',
      appealReject: 'Rejeter le recours',
      appealReason: 'Motif du recours',
      reviewNotifyError: 'Décision enregistrée, mais l\'auteur n\'a pas pu être averti.',
      notifyFrozenFromReport: 'Votre biographie a été gelée suite à un signalement. Consultez vos notifications.',
      moderationFreezeWhileReviewingDetail: 'La biographie devient en lecture seule pour l\'auteur et le signalement est clos.',
      takeOwnership: 'Prendre en charge',
      takingOwnership: 'Prise en charge…',
      approveAndPublish: 'Approuver et publier',
      publishWithWarning: 'Publier avec avertissement',
      returnToAuthor: 'Retourner à l\'auteur',
      removeBiography: 'Supprimer la biographie',
      messageToAuthor: 'Message à l\'auteur',
      messageToAuthorPlaceholder: 'Expliquez ce qui doit être corrigé…',
      confirmApprove: 'Approuver et publier ?',
      confirmApproveDetail: 'La biographie sera publiée et l\'auteur sera notifié.',
      confirmPublishWarning: 'Publier avec avertissement ?',
      confirmPublishWarningDetail: 'La biographie sera publiée mais l\'auteur recevra un rappel sur les directives de contenu.',
      confirmReturn: 'Retourner à l\'auteur ?',
      confirmReturnDetail: 'La biographie repassera en brouillon et l\'auteur recevra votre message.',
      confirmRemove: 'Supprimer la biographie ?',
      confirmRemoveDetail: 'Cela supprimera définitivement la biographie. L\'auteur sera notifié. Action irréversible.',
      confirmAction: 'Confirmer',
      cancelAction: 'Annuler',
      internalNotesPlaceholder: 'Ajouter des notes internes (non visibles aux utilisateurs)…',
      saveNotes: 'Enregistrer les notes',
      savingNotes: 'Enregistrement…',
      notesSaved: 'Notes enregistrées',
      notifyPublished: 'Votre biographie a été examinée et publiée.',
      notifyPublishedWarning: 'Votre biographie a été publiée. Veuillez consulter nos directives de contenu.',
      notifyReturned: 'Votre biographie a été retournée pour révision.',
      notifyRemoved: 'Votre biographie a été supprimée pour violation de nos directives de contenu.',
      assignedToYou: 'Assigné à vous',
      assignedToOther: 'Assigné à un autre réviseur',
      usersTitle: 'Gestion des utilisateurs',
      usersSubtitle: 'Gérer les rôles et les comptes utilisateurs',
      usersNavLink: 'Utilisateurs',
      usersSearchPlaceholder: 'Rechercher par nom ou email…',
      usersColAvatar: 'Avatar',
      usersColName: 'Nom',
      usersColEmail: 'Email',
      usersColRole: 'Rôle',
      usersColJoined: 'Inscrit',
      usersColBiographies: 'Biographies',
      usersColActions: 'Actions',
      usersSaveRole: 'Enregistrer le rôle',
      usersRoleUser: 'Utilisateur',
      usersRoleReviewer: 'Réviseur',
      usersRoleAdmin: 'Admin',
      usersRoleSuperAdmin: 'Super Admin',
      usersChangeRoleTitle: 'Changer le rôle',
      usersChangeRoleMessage: "Changer le rôle de {name} de {old} à {new} ?",
      usersChangeRoleFrom: 'de',
      usersChangeRoleTo: 'à',
      usersRoleUpdated: 'Rôle mis à jour avec succès',
      usersCannotChangeSelf: 'Vous ne pouvez pas modifier votre propre rôle.',
      usersCannotChangeSelfTooltip: 'Vous ne pouvez pas modifier votre propre rôle',
      usersPrev: 'Précédent',
      usersNext: 'Suivant',
      usersPageOf: 'sur',
      usersAccessDenied: 'Accès Refusé',
      usersAccessDeniedMessage: 'Cette page est réservée aux super administrateurs.',
      usersPageRestrictedToAdmins: 'Cette page est réservée aux administrateurs.',
      usersRedirectingIn: 'Redirection dans',
      usersLoadError: 'Impossible de charger les utilisateurs.',
      usersColStatus: 'Compte',
      usersStatusActive: 'Actif',
      usersStatusSuspended: 'Suspendu',
      usersStatusWaitlist: 'Liste d’attente',
      usersFilterAll: 'Tous les comptes',
      usersGrantAccess: 'Donner l’accès',
      usersSelectVisible: 'Sélectionner les visibles',
      usersSelectOldest: 'Sélectionner les plus anciens',
      usersOldestCount: 'Combien des premières inscriptions ?',
      usersGrantConfirmTitle: 'Donner l’accès à ces comptes ?',
      usersGrantConfirmDetail:
        '{count} personnes pourront se connecter et écrire. Chacune recevra un e-mail. Les comptes déjà actifs sont ignorés.',
      usersToastGranted: 'Accès accordé : {granted}. Ignorés (déjà actifs) : {skippedActive}.',
      usersGrantNoneSelected: 'Sélectionnez au moins un compte en liste d’attente.',
      usersSuspend: 'Suspendre',
      usersReinstate: 'Réactiver',
      usersDeleteUser: 'Supprimer l’utilisateur',
      usersConfirmSuspendTitle: 'Suspendre ce compte ?',
      usersConfirmSuspendDetail:
        'L’utilisateur sera déconnecté, ne pourra pas se connecter et sa biographie publique sera masquée. Un e-mail sera envoyé.',
      usersConfirmReinstateTitle: 'Réactiver ce compte ?',
      usersConfirmReinstateDetail: 'L’utilisateur pourra à nouveau se connecter. Un e-mail sera envoyé.',
      usersConfirmDeleteTitle: 'Supprimer définitivement cet utilisateur ?',
      usersConfirmDeleteDetail:
        'Le compte et les données associées seront supprimés. Action irréversible. Un e-mail sera envoyé.',
      usersToastSuspended: 'Compte suspendu.',
      usersToastReinstated: 'Compte réactivé.',
      usersToastDeleted: 'Utilisateur supprimé.',
      usersActionFailed: 'Action impossible. Réessayez.',
      usersReviewerLanguages: 'Langues de révision',
      usersReviewerLanguagesSaved: 'Langues du réviseur mises à jour.',
      usersReviewerLanguagesError: 'Impossible de mettre à jour les langues du réviseur.',
      overviewTitle: 'Vue d\'ensemble Admin',
      overviewSubtitle: 'Santé de la plateforme et statistiques clés en un coup d\'œil',
      navOverview: 'Vue d\'ensemble',
      navModeration: 'Modération',
      navBiographies: 'Biographies',
      navPublicCatalog: 'Catalogue public',
      navReview: 'File de révision',
      navUsers: 'Utilisateurs',
      navAiStats: 'Stats IA',
      reviewPageTitle: 'File de révision des biographies',
      reviewPageSubtitle:
        'File d\u2019attente de r\u00e9vision auteur apr\u00e8s screening IA — n\u2019inclut pas les signalements des lecteurs (voir Mod\u00e9ration).',
      reviewColSubject: 'Sujet',
      reviewColTitle: 'Titre',
      reviewColAuthor: 'Auteur',
      reviewColLanguage: 'Langue',
      reviewColType: 'Type',
      reviewColSubmitted: 'Soumis le',
      reviewColRead: 'Lire',
      reviewColActions: 'Actions',
      reviewApprove: 'Approuver',
      reviewReject: 'Refuser',
      reviewConfirmReject: 'Confirmer le refus',
      reviewCancelReject: 'Annuler',
      reviewReasonLabel: 'Motif du refus',
      reviewReasonPlaceholder: 'Expliquez pourquoi la biographie est renvoyée pour révision…',
      reviewReasonRequired: 'Veuillez fournir un motif (au moins 10 caractères).',
      reviewEmpty: 'Aucune biographie en attente de révision',
      reviewEmptySubtitle: 'Tout est à jour ! Il n\'y a actuellement aucune biographie dans la file de révision.',
      reviewLoadError: 'Impossible de charger la file de révision.',
      reviewApproveError: 'Impossible d\'approuver la biographie.',
      reviewRejectError: 'Impossible de refuser la biographie.',
      reviewFlaggedPassages: 'passages signalés',
      reviewApprovePassage: 'Approuver le passage',
      reviewRejectPassage: 'Rejeter le passage',
      reviewAllPassagesReviewed: 'Tous les passages révisés — prêt à décider',
      reviewAiReason: 'Raison de l\'IA',
      aiStatsPageTitle: 'Statistiques d\'utilisation de l\'IA',
      aiStatsPageSubtitle: 'Surveiller l\'utilisation des fonctions IA par tous les utilisateurs',
      aiStatsDataNote: 'Note : les données d\'utilisation sont conservées pendant 30 jours.',
      aiStatsFilterToday: 'Aujourd\'hui',
      aiStatsFilterLast7: '7 derniers jours',
      aiStatsFilterLast30: '30 derniers jours',
      aiStatsFilterAllTime: 'Tout le temps',
      aiStatsTotalRequests: 'Requêtes IA totales',
      aiStatsUniqueUsers: 'Utilisateurs uniques',
      aiStatsMostUsedAction: 'Action la plus utilisée',
      aiStatsAvgPerUser: 'Moy. requêtes / utilisateur',
      aiStatsSection1: 'Résumé',
      aiStatsSection2: 'Utilisation par type d\'action',
      aiStatsSection3: 'Principaux utilisateurs IA',
      aiStatsSection4: 'Utilisation quotidienne (14 derniers jours)',
      aiStatsColAction: 'Action',
      aiStatsColCount: 'Requêtes',
      aiStatsColName: 'Nom',
      aiStatsColEmail: 'Email',
      aiStatsColTotalRequests: 'Requêtes totales',
      aiStatsColLastUsed: 'Dernière utilisation',
      aiStatsColDate: 'Date',
      aiStatsColUniqueUsers: 'Utilisateurs uniques',
      aiStatsNoData: 'Aucune donnée pour cette période.',
      aiStatsLoadError: 'Impossible de charger les statistiques IA.',
      aiStatsNever: 'Jamais',
      statTotalUsers: 'Utilisateurs Totaux',
      statNewThisWeek: 'Nouveaux cette semaine',
      statActiveThisMonth: 'Actifs ce mois',
      statTotalBiographies: 'Biographies Totales',
      statPublished: 'Publiées',
      statUnderReview: 'En révision',
      statRemoved: 'Supprimées',
      statOpenReports: 'Signalements ouverts',
      statInReview: 'En révision',
      statResolvedThisWeek: 'Résolus cette semaine',
      sectionUsers: 'Utilisateurs',
      sectionBiographies: 'Biographies',
      sectionModeration: 'Modération',
      sectionQuickActions: 'Actions Rapides',
      quickActionModeration: 'Aller à la Modération',
      quickActionUsers: 'Gérer les Utilisateurs',
      quickActionBiographies: 'Voir les Biographies',
      quickActionPublicCatalog: 'Ouvrir le catalogue public',
      quickActionReview: 'File de révision',
      guardAccessDenied: 'Accès refusé',
      guardAccessDeniedMessage: 'Vous n\'avez pas la permission d\'accéder à cette zone.',
      guardRedirectingIn: 'Redirection dans {seconds}s…',
      overviewPeriodLast7Days: '7 derniers jours',
      overviewPeriodLast30Days: '30 derniers jours',
      overviewParseErrorBanner: '{count} {count, plural, one {biographie publiée} other {biographies publiées}} au cours des 7 derniers jours ont contourné le filtrage IA en raison d\'une erreur d\'analyse. Une révision manuelle peut être nécessaire.',
      overviewKbDriftBanner:
        'Echo est à la version {indexed} de la base de connaissances, le manuel déployé est {build}. Relancez le seed pour aligner les réponses.',
      overviewKbSeedAction: 'Recharger la knowledge Echo',
      maintenanceSection: 'Maintenance',
      maintenanceTitle: 'Mode maintenance du site',
      maintenanceDescription:
        'Lorsqu’il est activé, les visiteurs voient une page de maintenance. Les administrateurs peuvent toujours utiliser tout le site.',
      maintenanceEnabledLabel: 'Maintenance activée',
      maintenanceDisabledLabel: 'Maintenance désactivée',
      maintenanceConfirmTitle: 'Activer le mode maintenance ?',
      maintenanceConfirmDetail: 'Le site ne sera visible que pour les administrateurs.',
      maintenanceLastChanged: 'Dernière modification par {who} le {when}',
      maintenanceNever: 'jamais',
      maintenanceUnknownActor: 'inconnu',
      maintenanceLoadError: 'Impossible de charger l’état de la maintenance.',
      maintenanceSaveError: 'Impossible de mettre à jour l’état de la maintenance.',
      overviewViewAffected: 'Voir les biographies concernées',
      reviewConflictTitle: 'Un autre réviseur travaille sur cette biographie',
      reviewConflictDescription: 'Un autre réviseur a cette biographie ouverte. En continuant, vous annulerez son verrou et soumettrez votre décision.',
      reviewConflictCancel: 'Annuler',
      reviewConflictProceed: 'Continuer quand même',
      reviewInReviewLabel: 'En révision',
      reviewUndo: 'Annuler',
      reviewPassagesRemaining: '{count} restants',
      reviewCauseFlagged: 'Le contrôle automatique a donné une alerte : lisez tout le texte.',
      reviewCauseFailed: 'Le contrôle automatique a échoué : relancez-le ou lisez tout le texte.',
      reviewCauseTextChanged: 'Le texte a changé pendant le contrôle : relancez-le.',
      reviewCauseIncomplete: 'Le contrôle n’a pas couvert tout le texte : relancez-le ou lisez-le en entier.',
      reviewChecking: 'Contrôle automatique en cours',
      reviewNoReader: 'Aucun réviseur pour cette langue',
      reviewAssignedTo: 'Assignée à {name}',
      reviewUnassigned: 'Non assignée',
      reviewRetry: 'Relancer le contrôle',
      reviewRetryStarted: 'Contrôle lancé. Si le texte le passe, la biographie est publiée automatiquement.',
      reviewRetryError: 'Le contrôle n’a pas pu démarrer. Réessayez dans une minute.',
      reviewRetryNoCover: 'La photo de couverture manque : le contrôle ne peut pas démarrer.',
      reviewNeedsNewCheck: 'Non publiée : le texte actuel n’a pas été contrôlé. Relancez d’abord le contrôle.',
      reviewSeverity1: 'Léger',
      reviewSeverity2: 'Moyen',
      reviewSeverity3: 'Grave',
      reviewPassageApproved: 'Passage approuvé',
      reviewPassageRejected: 'Passage rejeté',
      reviewPassageNoText: 'Le contrôle n’a pas indiqué la phrase : lisez tout le texte.',
      reviewPassageNotFound: '(introuvable dans le texte : cherchez-le à la main)',
      reviewOpenText: 'Lire le texte avec les passages surlignés',
      reviewTextNote: 'Voici tout le texte qui sera publié.',
      reviewPhotosTitle: 'Photos',
      reviewPhotosNote: 'Les photos sont contrôlées automatiquement avant la publication, mais le contrôle peut se tromper : regardez-les avant d’approuver.',
      reviewPhotosError: 'Certaines photos n’ont pas pu être chargées. Rechargez la page avant d’approuver.',
      reviewLanguageTitle: 'Ce n’est pas une de vos langues',
      reviewLanguageText: 'Ce texte est en « {language} », qui ne fait pas partie de vos langues de révision. N’approuvez que si vous l’avez vraiment compris.',
      reviewLanguageProceed: 'Approuver quand même',
      reviewExpand: 'Afficher les passages signalés',
      reviewCollapse: 'Masquer les passages signalés',
      reviewCausePhotos: 'Certaines photos n’ont pas été contrôlées : répétez le contrôle ou regardez-les toutes.',
      reviewCauseAuthor: 'Doutes légers : l’auteur a demandé qu’une personne décide.',
      reviewCauseAfterRequest: 'Corrigée après une demande de modifications : vérifiez que la correction suffit.',
      reviewPhotoFlagged: 'Le doute porte sur cette photo : ouvrez le texte et les photos pour la voir.',
      reviewTranslate: 'Traduction d’urgence',
      reviewTranslateIntro: 'À utiliser seulement si personne lisant cette langue n’est disponible. Une traduction peut atténuer ou perdre une offense : en cas de doute, demandez à quelqu’un qui connaît la langue.',
      reviewTranslateReaders: 'Ces réviseurs lisent cette langue : {names}. La voie normale est de leur confier le cas. Continuez seulement s’ils ne sont pas disponibles.',
      reviewTranslateConfirm: 'Ils ne sont pas disponibles : traduire',
      reviewTranslateProgress: 'Traduction en cours : partie {done} sur {total}',
      reviewTranslateDone: 'Traduction automatique. Son utilisation est enregistrée dans le cas.',
      reviewTranslateMissing: '(non traduit : lisez l’original)',
      reviewTranslateError: 'La traduction s’est interrompue. Réessayez.',
      reviewTranslateNoCase: 'Cette biographie n’a pas de cas ouvert : répétez d’abord le contrôle depuis la file.',
      reviewTranslateRetry: 'Continuer la traduction',
      reviewTranslateLabel: 'Traduction',
      reviewBlocks: {
        freeflow: 'Texte',
        final_version: 'Version finale',
        title_and_names: 'Titre et noms',
        photo_captions: 'Légendes des photos',
        life_events: 'Événements de la vie',
        relations: 'Relations',
        dedication: 'Dédicace',
        epigraph: 'Épigraphe',
        preface: 'Préface',
        epilogue: 'Épilogue',
        acknowledgements: 'Remerciements',
        specific_credits: 'Crédits',
      },
      reportLockWarning: 'Ce signalement est assigné à un autre modérateur.',
      usersNoUsersFound: 'Aucun utilisateur trouvé',
      bioPageTitle: 'Toutes les Biographies',
      bioPageSubtitle: 'Parcourez, recherchez et gérez toutes les biographies du système',
      bioSearchPlaceholder: 'Rechercher par titre ou auteur…',
      bioFilterStatus: 'Statut',
      bioFilterType: 'Type',
      bioFilterSort: 'Trier',
      bioFilterAll: 'Tous',
      bioStatusDraft: 'Brouillon',
      bioStatusPublished: 'Publiée',
      bioStatusUnderReview: 'En révision',
      bioStatusPdfDraft: 'Brouillon PDF',
      bioStatusLockedPendingScreening: 'Filtrage en attente',
      bioStatusRemoved: 'Supprimée',
      bioStatusSuspendedPendingVerification: 'Suspendue en vérification',
      bioStatusRevisionRequested: 'Révision demandée',
      bioStatusRevisionPendingReview: 'Révision en examen',
      bioStatusRevisionOverdue: 'Révision en retard',
      bioTypeAll: 'Tous les types',
      bioTypeAutobiography: 'Autobiographie',
      bioTypeDeceased: 'Défunt',
      bioSortNewest: 'Plus récentes',
      bioSortOldest: 'Plus anciennes',
      bioSortRecentlyPublished: 'Récemment publiées',
      bioSortMostViews: 'Plus vues',
      bioCountOne: '{count} biographie',
      bioCountOther: '{count} biographies',
      usersCountOne: '{count} utilisateur',
      usersCountOther: '{count} utilisateurs',
      bioColTitle: 'Titre',
      bioColAuthor: 'Auteur',
      bioColType: 'Type',
      bioColStatus: 'Statut',
      bioColViews: 'Vues',
      bioColCreated: 'Créée',
      bioColPublished: 'Publiée',
      bioColActions: 'Actions',
      bioActionView: 'Voir',
      bioNoResults: 'Aucune biographie trouvée.',
      bioLoadError: 'Impossible de charger les biographies.',
      bioPrev: 'Précédent',
      bioNext: 'Suivant',
      bioPageOf: 'sur',
      bioPanelTitle: 'Détails de la Biographie',
      bioPanelSection1: 'Infos Biographie',
      bioPanelSection2: 'Aperçu du Contenu',
      bioPanelSection3: 'Actions Admin',
      bioPanelAuthor: 'Auteur',
      bioPanelEmail: 'Email',
      bioPanelType: 'Type',
      bioPanelStatus: 'Statut',
      bioPanelPrivacy: 'Confidentialité',
      bioPanelCreated: 'Créée',
      bioPanelUpdated: 'Mise à jour',
      bioPanelShareToken: 'Jeton de partage',
      bioPanelNoContent: 'Aucune section de contenu trouvée.',
      bioPanelOpenFull: 'Ouvrir la biographie complète',
      bioPrivatePrivacy: 'Privée',
      bioFamilyPrivacy: 'Famille',
      bioPublicPrivacy: 'Publique',
      bioActionForcePublish: 'Forcer la publication',
      bioActionSetDraft: 'Remettre en brouillon',
      bioActionRemove: 'Supprimer la biographie',
      bioActionRestore: 'Restaurer la biographie',
      bioActionForcePublishConfirm: 'Forcer la publication de cette biographie ?',
      bioActionForcePublishDetail: 'La biographie sera publiée immédiatement et l\'auteur sera notifié.',
      bioActionSetDraftConfirm: 'Remettre en brouillon ?',
      bioActionSetDraftDetail: 'La biographie sera remise en brouillon et l\'auteur sera notifié.',
      bioActionRemoveConfirm: 'Supprimer cette biographie ?',
      bioActionRemoveDetail: 'La biographie sera masquée pour tous les utilisateurs non-staff. L\'auteur sera notifié. Cette action est réversible.',
      bioActionRestoreConfirm: 'Restaurer cette biographie ?',
      bioActionRestoreDetail: 'La biographie sera restaurée en brouillon et l\'auteur pourra la réviser.',
      bioActionConfirm: 'Confirmer',
      bioActionCancel: 'Annuler',
      bioNotifyForcePublished: 'Votre biographie a été publiée par un administrateur.',
      bioNotifySetDraft: 'Votre biographie a été remise en brouillon par un administrateur.',
      bioNotifyRemoved: 'Votre biographie a été supprimée par un administrateur.',
      bioNotifyRestored: 'Votre biographie a été restaurée. Vous pouvez la réviser et la republier.',
      bioActionSuccess: 'Action effectuée avec succès.',
      bioActionError: 'Impossible d\'effectuer l\'action.',
      bioActionFreeze: 'Geler la biographie',
      bioActionUnfreeze: 'Dégeler la biographie',
      bioActionFreezeConfirm: 'Geler cette biographie ?',
      bioActionFreezeDetail: 'La biographie sera en lecture seule pour l\'auteur. L\'auteur sera notifié. Cette action est réversible.',
      bioActionUnfreezeConfirm: 'Dégeler cette biographie ?',
      bioActionUnfreezeDetail: 'L\'auteur retrouvera un accès complet à l\'édition. L\'auteur sera notifié.',
      bioNotifyFrozen: 'Votre biographie a été gelée par un administrateur et est maintenant en lecture seule.',
      bioNotifyUnfrozen: 'Votre biographie a été dégelée par un administrateur. Vous pouvez à nouveau la modifier.',
      bioStatusFrozen: 'Gelée',
    },
    publicBiographies: {
      pageTitle: 'Biographies Publiées',
      pageSubtitle: 'Découvrez des histoires de vie partagées avec le monde.',
      searchPlaceholder: 'Rechercher par titre ou auteur…',
      filterLanguage: 'Langue',
      filterType: 'Type',
      filterAll: 'Tous',
      typeAutobiography: 'Autobiographie',
      typeMemorial: 'Mémorial',
      provisionalMark: 'Dans les 30 premiers jours',
      pioneer: 'Pionnier',
      featured: 'À la une',
      langAll: 'Toutes les langues',
      chaptersCount: 'Chapitres',
      publishedOn: 'Publié',
      readBiography: 'Lire la biographie',
      noResults: 'Aucune biographie trouvée',
      noResultsSubtitle: 'Essayez de modifier votre recherche ou vos filtres.',
      loading: 'Chargement des biographies…',
      errorLoading: 'Impossible de charger les biographies.',
      untitled: 'Biographie sans titre',
      unknownAuthor: 'Auteur inconnu',
      featuredTitle: 'À la Une',
      mostReadTitle: 'Les Plus Lues',
      discoverTitle: 'Découvrir',
      signIn: 'Se connecter',
      startBiography: 'Commencer votre biographie',
      viewsCount: 'vues',
      langOriginal: 'Langue originale',
      availableIn: 'Disponible en',
      moreLanguagesAria: '{count} autres langues',
    },
    pwa: {
      installBannerText: 'Ajouter Biography Library à votre écran d\'accueil',
      installButton: 'Installer',
      dismissButton: 'Fermer',
      iosInstallText: "Pour installer : appuyez sur Partager (\u{1F4E4}) puis 'Sur l\u2019écran d\u2019accueil'",
    },
    meta: {
      tagline: 'Parce que chaque vie mérite d\'être rappelée',
    },
    notifications: {
      title: 'Notifications',
      empty: 'Vous n\'avez aucune notification pour le moment. Revenez plus tard.',
      markAllRead: 'Tout marquer comme lu',
      markAsRead: 'Marquer comme lu',
      unreadCount: '{count} non lues',
      open: 'Ouvrir',
      justNow: 'À l\'instant',
      biographyAutoPublished: 'Votre biographie a été révisée et publiée automatiquement.',
      reviewAssigned: 'Une biographie vous a été assignée pour révision.',
    },
    errors: {
      title: 'Une erreur s\'est produite',
      description: 'Une erreur inattendue s\'est produite. Votre travail a été sauvegardé automatiquement.',
      tryAgain: 'Réessayer',
      goToDashboard: 'Aller à l’accueil',
    },
    settings: {
      biographyType: {
        label: 'Type de biographie',
        autobiography: 'Autobiographie',
        memorial: 'Mémorial',
      },
      coverMode: {
        label: 'Style de couverture',
        graphic: 'Graphique (couleur de marque)',
        photo: 'Photo (depuis la galerie)',
        noPhotoWarning: 'Aucune photo de couverture sélectionnée. Allez dans la galerie et définissez le layout d\'une photo sur "Couverture".',
      },
      slug: {
        label: 'Identifiant URL',
        helper: 'Utilisé dans l\'URL publique. Lettres minuscules, chiffres et tirets uniquement.',
        duplicateError: 'Cet identifiant est déjà utilisé. Veuillez en choisir un autre.',
      },
      coverPreview: 'Aperçu de la couverture',
      noCoverPhoto: 'Aucune photo de couverture',
      goToPhotos: 'Ajouter dans Photos',
    },
    onboardingWizard: {
      stepProgress: 'Étape {current} sur {total}',
      typeSubtitle: 'Indiquez pour qui est cette biographie. Vous confirmerez vos droits légaux à l\'étape suivante.',
      accountModelInfo:
        'Chaque compte gère une seule biographie (autobiographie ou mémorial — choisissez avec soin). Pour un autre projet plus tard, créez un compte séparé avec une autre adresse e-mail. D\'autres proches peuvent écrire leur propre perspective sur la même personne avec leurs propres comptes. Une fois l\'original publié, vous pouvez en ajouter les traductions comme éditions : un autre compte n\'est pas nécessaire.',
      legalSubtitle: 'Veuillez lire et confirmer chaque déclaration pour continuer.',
      pathTitle: 'Comment souhaitez-vous travailler ?',
      pathSubtitle: 'Choisissez votre parcours initial. Vous pourrez changer d\'approche plus tard.',
      pathHint: 'Après cette étape, un court tour guidé de l\'éditeur s\'affichera dans votre langue.',
      publishReadyDescription: 'Importez un texte terminé et avancez vers la publication et l\'export PDF.',
      skipForNow: 'Passer pour l\'instant',
      startTour: 'Créer et lancer le tour',
      resumeIntro: 'Reprendre l\'introduction',
      resumeIntroDescription: 'Reprenez la configuration guidée là où vous l\'avez laissée.',
      reviewIntro: 'Revoir l\'introduction',
      tourCompleted: 'Tour terminé — bonne écriture !',
      tourSkip: 'Passer le tour',
      tourNext: 'Suivant',
      tourBack: 'Retour',
      tourFinish: 'Terminer',
      tourStepOptional: 'Vous pouvez essayer l\'action mise en évidence, ou appuyer sur Suivant pour continuer sans.',
      tourTryStep: 'Essayer',
      tryActionHint: 'Essayez l\'action mise en évidence pour continuer.',
    },
    onboardingTour: {
      sectionsOverviewTitle: 'Chapitres',
      sectionsOverviewDesc:
        'Les chapitres apparaissent ici quand vous marquez un titre de chapitre. Sélectionnez-en un pour y aller. Si la liste est vide, le texte reste d\'un seul tenant.',
      bookTitleTitle: 'Titre du livre',
      bookTitleDesc:
        'Le titre est en haut du menu de gauche. Cliquez pour renommer la biographie. Le nom de l’auteur est juste en dessous.',
      privacyTitle: 'Visibilité',
      privacyDesc:
        'Elle est dans Outils. Cliquez pour ouvrir une fenêtre permettant de choisir entre Privée (par défaut), Famille (avec lien copiable) et Publique.',
      editorToolsTitle: 'Outils',
      editorToolsDesc:
        'La plupart des outils sont repliés ici : visibilité, vos données, notes, photos, structure du livre et révision. Importer et Exporter restent au-dessus de ce bouton, toujours visibles.',
      echoPanelTitle: 'Écrire avec Echo',
      echoPanelDesc:
        'Echo est sous la page. Posez des questions ou demandez un brouillon. Le texte propre n\'entre dans la biographie que si vous l\'acceptez.',
      editSectionTitle: 'La page',
      editSectionDesc:
        'La biographie est une seule page. Vous pouvez la corriger, coller ou écrire directement. Echo, en dessous, propose des ajustements et pose des questions. Le texte propre n\'entre que si vous l\'acceptez.',
      chapterTitleTourTitle: 'Titre de chapitre',
      chapterTitleTourDesc:
        'Marque une ligne comme titre de chapitre. Il apparaît dans la liste à gauche et, dans le PDF, il est plus grand et commence une nouvelle page. Le texte continue sur la même page.',
      aiCreditsTitle: 'Crédits IA',
      aiCreditsDesc:
        'Ce compteur indique combien d\'actions assistées par IA il vous reste aujourd\'hui et cette semaine. Les comptes standard ont des limites quotidiennes et hebdomadaires. Vous pouvez désactiver les fonctions IA dans les Paramètres : la mémoire d’Echo est alors effacée pour toutes vos biographies.',
      echoVoiceTitle: 'Voix d\'Echo',
      echoVoiceDesc:
        'Sous la bande noire d’Echo, l’icône haut-parleur est avec le microphone, à gauche du champ d’écriture. Elle active ou coupe les réponses vocales, désactivées au départ. Vous pouvez parler sans interruption jusqu’à 60 minutes à la fois.',
      echoVoiceFreeflowTitle: 'Voix d\'Echo',
      echoVoiceFreeflowDesc:
        'Ouvrez Echo via le bouton flottant, puis utilisez l\'icône haut-parleur dans le chat pour couper ou réactiver la voix.',
      notesTitle: 'Notes et rappels',
      notesDesc: 'Dans Outils. Conservez ici notes et rappels, séparés du texte publié.',
      photosTitle: 'Photos',
      photosDesc: 'Dans Outils. Ajoutez des images à la galerie et associez-les aux chapitres.',
      importTextTitle: 'Importer du texte',
      importTextDesc: 'Toujours visible, juste avant Exporter. Collez ou téléversez du texte depuis Word, un PDF ou un fichier texte.',
      exportTextTitle: 'Exporter en PDF ou en texte',
      exportTextDesc:
        'Exporter est toujours visible en bas du menu latéral, à côté de l’état d’enregistrement. Téléchargez en PDF, TXT ou DOCX. Le PDF est une épreuve de mise en page jusqu’à la phase de révision PDF, où chaque téléchargement compte comme un brouillon.',
      bookStructureTitle: 'Structure du livre',
      bookStructureDesc: 'Dans Outils. Définissez couverture, crédits et mise en page avant l’export.',
      reviewPublicationTitle: 'Révision et publication',
      reviewPublicationDesc:
        'Dans Outils. Soumettez la biographie à la révision, vérifiez les brouillons PDF et publiez quand vous êtes prêt.',
      freeflowEditorTitle: 'Zone d\'écriture',
      freeflowEditorDesc:
        'C\'est votre espace principal d\'écriture. Tapez librement ou collez du texte importé, puis utilisez les outils du panneau latéral.',
      echoBubbleTitle: 'Assistant Echo',
      echoBubbleDesc:
        'Touchez le bouton Echo en bas à droite pour ouvrir l\'assistant IA pendant que vous écrivez.',
      publishImportTitle: 'Importer votre texte',
      publishImportDesc: 'Amenez votre biographie terminée sur la plateforme via Importer.',
      publishFinalTitle: 'Version finale',
      publishFinalDesc: 'Peaufinez votre texte ici avant de passer aux brouillons PDF et à la publication.',
      publishExportTitle: 'Exporter',
      publishExportDesc: 'Exportez un brouillon PDF ou une copie texte pour voir à quoi ressemblera le livre.',
      mobileMenuTitle: 'Menu chapitres et outils',
      mobileMenuDesc:
        'Sur téléphone et tablette, touchez l’icône menu à gauche dans l’en-tête du site pour ouvrir chapitres et outils. Le tour ouvre ce panneau aux étapes suivantes.',
      mobileSidebarOverviewHint:
        'La liste des chapitres et les outils sont dans ce panneau. Sur téléphone et tablette, ouvrez-le avec l’icône menu à gauche dans l’en-tête du site.',
      permanenceSelfTitle: 'Mes données',
      permanenceSelfDesc:
        'Ouvrez-le pour noter votre nom, votre naissance, les lieux où vous avez vécu et les personnes liées à vous. Ce n’est pas le texte de l’histoire : cela reste avec la fiche.',
      permanenceMemorialTitle: 'Qui était cette personne',
      permanenceMemorialDesc:
        'Ouvrez-le pour noter le nom, la naissance et le décès, les lieux où cette personne a vécu et les personnes liées à cette vie. Ce n’est pas le texte de l’histoire : cela reste avec la fiche.',
    },
    echo: {
      hubEmpty: 'Bonjour ! Je suis Echo. Je vous guide pour votre biographie — à voix ou par écrit.',
      resumeBiography: 'Continuer : {title}',
      resumeButton: 'Reprendre la biographie',
      newGuided: 'Racontez avec Echo, votre IA personnelle qui vous guide pas à pas.',
      newImport: 'J\'ai déjà un texte à importer',
      newPublishOnly: 'Préparer un texte existant pour publication',
      myBiographies: 'Mes biographies',
      pickBiography: 'Choisir une biographie',
      untitledBiography: 'Sans titre',
      inputPlaceholder: 'Écrivez ou utilisez le micro…',
      statusListening: 'Je vous écoute…',
      statusSpeaking: 'Je parle…',
      statusThinking: 'Je réfléchis…',
      statusFormulatingReply: 'Je lis ce que tu m\'as écrit…',
      statusWelcome: 'Écrivez ou utilisez le micro — je suis là pour vous guider',
      statusReady: 'Prêt pour votre prochaine question',
      statusVoiceMuted: 'Texte seul — voix désactivée',
      statusPreparingReply: 'Je te prépare une réponse…',
      statusReadingMessage: 'Je travaille encore…',
      statusWriting: 'J\'écris…',
      statusWaitingLines: [
        'Je lis ce que tu m\'as écrit…',
        'J\'y réfléchis un instant…',
        'Je te prépare une réponse…',
        'Je travaille encore…',
        'Je mets un peu plus de temps, mais je n\'ai pas arrêté…',
        'J\'y suis encore, j\'y suis presque…',
        'Merci d\'attendre, je termine…',
      ],
      statusStillWorking: 'Je mets un peu plus de temps, mais je n\'ai pas arrêté…',
      statusSlowApology: 'Merci d\'attendre, je termine…',
      statusLoadingHistory: 'Je charge notre conversation…',
      statusLoadingOlder: 'Chargement des messages précédents…',
      errorGeneric: 'Une erreur s\'est produite. Réessayez.',
      aiFeaturesDisabled:
        'Les fonctions d’IA sont désactivées. Echo et les autres outils d’écriture assistée redeviennent disponibles lorsque vous les réactivez dans les Paramètres.',
      goToSettings: 'Aller aux Paramètres',
      errorRateLimitBurst: 'Trop de demandes en peu de temps. Attendez un moment et réessayez.',
      errorRateLimitDaily: 'Vous avez atteint la limite du jour pour Echo. Elle se réinitialise à minuit UTC.',
      errorNotAvailableForEdition: 'Echo n’est pas disponible sur une édition traduite.',
      openEcho: 'Demander à Echo',
      assistantBar: 'Echo — votre assistant à l’écriture',
      panelEnlarge: 'Agrandir',
      panelReduce: 'Réduire',
      panelOpen: 'Ouvrir Echo',
      panelClose: 'Fermer Echo',
      closeEcho: 'Fermer',
      aiToolsMenu: 'Outils IA',
      changePath: 'Changer de parcours',
      changePathTitle: 'Changer de parcours d\'écriture',
      changePathDescription: 'Votre contenu sera conservé. Vous pouvez exporter une copie avant.',
      exportBeforeChange: 'Exporter une copie d\'abord',
      confirmPathChange: 'Convertir et continuer',
      onboardingWelcome: 'Bienvenue sur Biography Library. Je suis Echo — commençons.',
      pathChanged: 'Parcours mis à jour.',
      concentrationMode: 'Mode concentration',
      exitConcentration: 'Quitter le mode concentration',
      consultEcho: 'Echo',
      stopSpeaking: 'Arrêter',
      microphone: 'Microphone',
      recLabel: 'REC',
      recordingStopSend: 'Arrêter et envoyer',
      recordingElapsed: 'Enregistrement',
      recordingLimitWarning: 'L\'enregistrement s\'arrête dans {seconds} secondes et est envoyé automatiquement.',
      recordingLimitReached: 'La limite de {minutes} minutes est atteinte : votre enregistrement a été envoyé.',
      voiceRetryTranscription: 'Réessayer la transcription',
      voiceErrorPermission: 'Accès au microphone refusé. Autorisez le microphone dans les paramètres du navigateur et rechargez la page.',
      voiceErrorEmpty: 'Aucune voix détectée. Veuillez réessayer.',
      voiceErrorNetwork: 'Problème de connexion pendant la transcription. L\'enregistrement est conservé : appuyez sur réessayer.',
      voiceErrorServer: 'La transcription a échoué. L\'enregistrement est conservé : appuyez sur réessayer.',
      voiceErrorExpired: 'Votre session a expiré. Reconnectez-vous pour utiliser la voix.',
      voiceErrorTooLong: 'L\'enregistrement est trop long pour être transcrit. Enregistrez un message plus court.',
      voiceErrorLimitBurst: 'Trop d\'enregistrements de suite. Le vôtre est conservé : attendez une minute, puis appuyez sur réessayer.',
      voiceErrorLimitDaily: 'Vous avez atteint la limite d\'enregistrements vocaux sur 24 heures. Vous pouvez continuer à écrire au clavier et réutiliser la voix plus tard.',
      savedRecordingTitle: 'Votre récit est en sécurité',
      savedRecordingDetail: 'Enregistré le {when}, durée {length}. Il est sur cet appareil et doit encore être transformé en texte.',
      savedRecordingDelete: 'Supprimer',
      savedRecordingDeleteConfirm: 'Supprimer cet enregistrement ? Il ne pourra pas être récupéré.',
      savedRecordingKeep: 'La conserver',
      muteVoice: 'Couper la voix d\'Echo',
      unmuteVoice: 'Activer la voix d\'Echo',
      speakingBanner: 'Echo lit à voix haute…',
      activeSectionContext: 'Vous travaillez sur : {section}',
      sectionSwitchPrefix: '[Section active : « {section} »]',
      icebreakerHint: 'Vous pouvez demander, par exemple :',
      icebreakerDefaultSection: 'ce chapitre',
      insertDraftPrompt: 'Insérer ce texte dans l\'éditeur ?',
      insertDraftConfirm: 'Insérer dans l\'éditeur',
      insertDraftDismiss: 'Plus tard',
      insertDraftDone: 'Texte inséré dans l\'éditeur.',
      insertDraftCardTitle: 'Brouillon pour {section}',
      insertDraftCardSubtitle: 'Relisez le texte ci-dessous, puis insérez-le dans la biographie.',
      insertDraftLater: 'Plus tard',
      insertDraftShowPreview: 'Afficher l\'aperçu complet',
      insertDraftHidePreview: 'Réduire l\'aperçu',
      insertDraftReady: 'Brouillon prêt',
      insertDraftSectionMismatch: 'Sera inséré dans : {section} (pas le chapitre affiché actuellement).',
      insertDraftSuccessTitle: 'Texte inséré',
      insertDraftSuccessBody: 'Le brouillon a été ajouté à l\'éditeur. Vous pouvez le relire et le modifier à tout moment.',
      insertDraftOpenEditor: 'Ouvrir l\'éditeur',
      insertDraftDialogTitle: 'Brouillon inséré',
      insertDraftDialogDescription: 'Le texte a été ajouté à {section}. Ouvrez l\'éditeur pour le vérifier.',
      insertDraftContinueChat: 'Continuer dans le chat',
      insertDraftPendingBadge: '{count} brouillon à insérer',
      insertDraftReplaceCardTitle: 'Je remplace un passage',
      insertDraftReplaceCardSubtitle: 'Le texte ci-dessous prend la place de ce que tu as déjà écrit. Je ne l\'ajoute pas à la fin.',
      insertDraftReplaceConfirm: 'Remplacer',
      insertDraftReplacedLabel: 'À la place de :',
      insertDraftReplaceAllCardTitle: 'Je remplace chaque «{from}»',
      insertDraftReplaceAllCardSubtitle: 'Dans la page, chaque «{from}» devient «{to}».',
      insertDraftReplaceAllConfirm: 'Tout remplacer',
      insertDraftReplaceMissing: 'Je n\'ai pas trouvé ce passage, donc je n\'ai rien ajouté à la fin.',
      insertDraftLocked: 'Cette biographie est dans un état où le texte ne peut pas être modifié, donc je n\'ai rien ajouté.',
      undoLastChange: 'Annuler',
      undoLastChangeHint: 'Remet le texte comme il était avant le dernier changement',
      loadOlderMessages: 'Charger les messages précédents',
      earlierConversations: 'Conversations précédentes',
      loadingOlderMessages: 'Chargement…',
      ...getEchoGuideCopy('fr'),
      icebreakerPools: getEchoIcebreakerPools('fr'),
    },
  },
  de: {
    common: {
      loading: 'Laden...',
      saving: 'Speichern...',
      saved: 'Gespeichert',
      save: 'Speichern',
      cancel: 'Abbrechen',
      delete: 'L\u00f6schen',
      edit: 'Bearbeiten',
      create: 'Erstellen',
      back: 'Zur\u00fcck',
      close: 'Schlie\u00dfen',
      confirm: 'Best\u00e4tigen',
      signOut: 'Abmelden',
    },
    textLanguage: {
      label: 'Sprache des Textes',
      toolbarButton: 'Sprache',
      toolbarAria: 'Sprache des Textes: {name}',
      hint: 'Die Sprache, in der diese Biografie geschrieben ist. Das ist nicht die Sprache der Menüs.',
      interfaceLabel: 'Sprache der Oberfläche',
      searchPlaceholder: 'Nach Name oder Code suchen',
      regionLabel: 'Region (optional)',
      regionHint: 'Zum Beispiel BR für brasilianisches Portugiesisch.',
      noResults: 'Keine Sprache entspricht.',
      pdfUnavailableTitle: 'Für diese Schrift gibt es noch kein PDF',
      pdfUnavailableBody: 'Die Druckdatei deckt diese Schrift noch nicht ab. Der Text bleibt hier lesbar und lässt sich als Text exportieren. Lies ihn und bestätige, dass dies die Fassung ist, die du veröffentlichen willst.',
      declaration: 'Ich habe den Text gelesen und bestätige, dass dies die Fassung ist, die ich veröffentlichen will.',
      confirmPublication: 'Bestätigen und Prüfung starten',
      heldForOriginal: 'Die Prüfung ist bestanden. Die Übersetzung wird veröffentlicht, wenn das Original veröffentlicht ist.',
      originalNotPublished: 'Die Übersetzung wird eingereicht, wenn das Original veröffentlicht ist.',
      translationIdentical: 'Der Text ist mit dem Original identisch: schreibe die Übersetzung, bevor du sie einreichst.',
    },
    translate: {
      menuItem: 'In eine andere Sprache übersetzen',
      title: 'Übersetzen',
      instructions:
        'Übersetze deine Geschichte in eine andere Sprache. Die Übersetzung machst du selbst, oder jemand, dem du vertraust: Biography Library übersetzt nicht für dich und korrigiert den übersetzten Text nicht, weil nur wer geschrieben hat, weiß, was gemeint war. Der übliche Weg ist, aus einer Datei eine bereits fertige und bereits nachgelesene Übersetzung zu importieren, wie beim normalen Import; alternativ kannst du von einer Kopie des Originals oder von einem leeren Blatt ausgehen und den Text selbst schreiben oder einfügen. Im Editor kannst du ihn von Hand richten: Kapitel, Fett, Kursiv und die anderen Werkzeuge der Leiste. Es gibt weder die Grammatikprüfung noch den Assistenten. Die Übersetzung ist eine zweite Ausgabe derselben Geschichte: du bearbeitest sie, wann du willst, sie durchläuft dieselbe Prüfung wie das Original vor der Veröffentlichung und erscheint neben dem Original. Wenn du ein automatisches Übersetzungsprogramm nutzt, lies alles sorgfältig nach, bevor du importierst: Der veröffentlichte Text trägt deinen Namen.',
      existingTitle: 'Bereits vorhandene Ausgaben',
      open: 'Öffnen',
      originalRevised: 'Original nach der Übersetzung überarbeitet',
      startCopy: 'Von einer Kopie des Originals ausgehen',
      startBlank: 'Von einem leeren Blatt ausgehen',
      startImport: 'Eine bereits fertige Übersetzung importieren',
      create: 'Übersetzung erstellen',
      creating: 'Wird erstellt…',
      notPublishedHint: 'Du kannst eine Übersetzung beginnen, wenn deine Geschichte veröffentlicht ist',
      languageLabel: 'Sprache',
      bannerWriting: 'Du schreibst die {language}-Übersetzung von „{title}“',
      bannerOpenOriginal: 'Original öffnen',
      bannerManualOnly:
        'Hier wird der Text bereits übersetzt und bereits nachgelesen importiert und von Hand gerichtet: Kapitel, Fett, Kursiv und die anderen Editor-Werkzeuge. In einer Übersetzung gibt es weder die Grammatikprüfung noch den Assistenten.',
      bookStructureReminder:
        'Im Original sind ausgefüllt: {parts}. In dieser Übersetzung noch nicht.',
      driftMessage:
        'Das Original wurde nach der letzten Ausrichtung dieser Übersetzung überarbeitet. Prüfe, ob die Übersetzung aktualisiert werden muss.',
      driftConfirm: 'Ich habe geprüft, sie ist ausgerichtet',
      originalUnpublishedNote:
        'Das Original ist nicht veröffentlicht: du kannst schreiben, aber die Übersetzung erst einreichen, wenn es wieder veröffentlicht ist.',
      identicalSections: '{count} Abschnitte sind noch mit dem Original identisch',
      identicalSectionOne: '1 Abschnitt ist noch mit dem Original identisch',
      managedByOriginal: 'Vom Original verwaltet',
      coverMissingOnOriginal:
        'Diese Übersetzung verwendet das Titelbild des Originals, aber das Original hat keines. Füge eines in der Originalgeschichte hinzu und kehre dann hierher zurück.',
      noticeTitle: 'Du schreibst eine Übersetzung',
      noticeUnderstood: 'Verstanden',
      photoCaptionsReminder:
        'Bildunterschriften noch zu übersetzen: {missing} von {total}',
      deleteEdition: 'Diese Übersetzung löschen',
      deleteEditionConfirm: 'Diese Übersetzung löschen?',
      deleteEditionConfirmBody:
        'Die Übersetzung wird endgültig gelöscht, mit ihrem PDF und den anderen Dateien. Falls sie veröffentlicht ist, finden Leser sie nicht mehr. Das Original und seine Fotos bleiben unberührt.',
      errorInvalidLanguage: 'Diese Sprache ist für den Text nicht zulässig.',
      errorNotFound: 'Die Originalgeschichte wurde nicht gefunden.',
      errorForbidden: 'Du kannst keine Übersetzung dieser Geschichte erstellen.',
      errorOriginalIsEdition: 'Nur ein Original lässt sich übersetzen, keine andere Übersetzung.',
      errorFrozen: 'Diese Geschichte ist eingefroren und lässt sich nicht übersetzen.',
      errorOriginalNotPublished: 'Du kannst eine Übersetzung beginnen, wenn deine Geschichte veröffentlicht ist.',
      errorLanguageAlreadyPresent: 'Eine Ausgabe in dieser Sprache gibt es bereits.',
      errorGeneric: 'Die Übersetzung konnte nicht erstellt werden. Bitte erneut versuchen.',
      statusDraft: 'Entwurf',
      statusPublished: 'Veröffentlicht',
      statusOther: 'In Bearbeitung',
      importTitle: 'Bereits übersetzten Text importieren',
      importDescription:
        'Lade eine Datei hoch oder füge einen bereits übersetzten und bereits nachgelesenen Text ein. Im Editor richtest du ihn von Hand; es gibt weder die Grammatikprüfung noch den Assistenten.',
    },
    nav: {
      demoBiographies: 'Demo-Biografien',
      myBiography: 'Meine Biografie',
      workspace: 'Workspace',
      dashboard: 'Home',
      biography: 'Biografie',
      settings: 'Einstellungen',
      logout: 'Abmelden',
      admin: 'Admin',
      reviewer: 'Prüfer',
      notifications: 'Benachrichtigungen',
      darkMode: 'Dunkelmodus',
      decreaseFontSize: 'Schriftgr\u00f6\u00dfe verringern',
      increaseFontSize: 'Schriftgr\u00f6\u00dfe vergr\u00f6\u00dfern',
      signOut: 'Abmelden',
    },
    auth: {
      login: 'Anmelden',
      register: 'Registrieren',
      email: 'E-Mail',
      password: 'Passwort',
      name: 'Name',
      confirmPassword: 'Passwort best\u00e4tigen',
      alreadyHaveAccount: 'Haben Sie bereits ein Konto?',
      dontHaveAccount: 'Haben Sie noch kein Konto?',
      signIn: 'Anmelden',
      signUp: 'Registrieren',
      loggingIn: 'Anmeldung l\u00e4uft...',
      creatingAccount: 'Konto wird erstellt...',
      welcomeBack: 'Willkommen zur\u00fcck',
      createYourAccount: 'Erstellen Sie Ihr Konto',
      registerSubtitle: 'Beginnen Sie noch heute, Lebensgeschichten zu bewahren und zu teilen',
      fullName: 'Vollst\u00e4ndiger Name',
      yourName: 'Ihr Name',
      emailPlaceholder: 'sie@beispiel.de',
      enterPassword: 'Geben Sie Ihr Passwort ein',
      atLeastSixChars: 'Mindestens 10 Zeichen',
      repeatPassword: 'Passwort wiederholen',
      passwordsDoNotMatch: 'Passw\u00f6rter stimmen nicht \u00fcberein',
      passwordMinLength: 'Das Passwort muss mindestens 10 Zeichen lang sein',
      createOne: 'Konto erstellen',
      createAccount: 'Konto erstellen',
      forgotPassword: 'Passwort vergessen?',
      forgotPasswordTitle: 'Ihr Passwort zur\u00fccksetzen',
      forgotPasswordSubtitle: 'Geben Sie Ihre E-Mail-Adresse ein und wir senden Ihnen einen Link zum Zur\u00fccksetzen Ihres Passworts',
      forgotPasswordButton: 'Zur\u00fccksetzen-Link senden',
      forgotPasswordSending: 'Wird gesendet...',
      forgotPasswordSuccess: '\u00dcberpr\u00fcfen Sie Ihre E-Mail',
      forgotPasswordSuccessDetail: 'Wir haben einen Link zum Zur\u00fccksetzen des Passworts an Ihre E-Mail-Adresse gesendet. Bitte \u00fcberpr\u00fcfen Sie Ihren Posteingang.',
      backToLogin: 'Zur\u00fcck zur Anmeldung',
      resetPassword: 'Passwort zur\u00fccksetzen',
      resetPasswordTitle: 'Neues Passwort festlegen',
      resetPasswordSubtitle: 'Geben Sie Ihr neues Passwort unten ein',
      newPassword: 'Neues Passwort',
      confirmNewPassword: 'Neues Passwort best\u00e4tigen',
      resetPasswordButton: 'Passwort aktualisieren',
      resetPasswordUpdating: 'Wird aktualisiert...',
      resetPasswordSuccess: 'Passwort aktualisiert',
      resetPasswordSuccessDetail: 'Ihr Passwort wurde erfolgreich aktualisiert. Sie k\u00f6nnen sich jetzt mit Ihrem neuen Passwort anmelden.',
      resetPasswordInvalidLink: 'Ung\u00fcltiger oder abgelaufener Link',
      resetPasswordInvalidLinkDetail: 'Dieser Link zum Zur\u00fccksetzen des Passworts ist abgelaufen oder wurde bereits verwendet. Bitte fordern Sie einen neuen an.',
      resetPasswordRequestNew: 'Neuen Zur\u00fccksetzen-Link anfordern',
      resetPasswordVerifying: 'Ihr Link wird \u00fcberpr\u00fcft...',
      atLeastEightChars: 'Mindestens 10 Zeichen',
      verifyEmailTitle: 'E-Mail best\u00e4tigen',
      verifyEmailSubtitle: 'Wir haben eine Best\u00e4tigungs-E-Mail an Ihre Adresse gesendet. Bitte \u00fcberpr\u00fcfen Sie Ihren Posteingang und klicken Sie auf den Link, um Ihr Konto zu aktivieren.',
      verifySentTo: 'Wir haben einen Best\u00e4tigungslink gesendet an',
      verifyEmailDetail: 'Keine E-Mail erhalten? \u00dcberpr\u00fcfen Sie Ihren Spam-Ordner oder senden Sie sie erneut.',
      verifyEmailLinkSent: 'Wir haben Ihnen einen Best\u00e4tigungslink gesendet. Klicken Sie auf den Link in der E-Mail, um Ihr Konto zu aktivieren.',
      verifyEmailAutoUpdate: 'Diese Seite wird nach der Best\u00e4tigung automatisch aktualisiert.',
      verifyEmailChecking: 'Wird \u00fcberpr\u00fcft...',
      verifyEmailAlreadyConfirmed: 'Ich habe bereits best\u00e4tigt, anmelden',
      verifyEmailConfirmedTitle: 'E-Mail best\u00e4tigt!',
      verifyEmailConfirmedDetail: 'Ihr Konto wurde verifiziert. Weiterleitung zu Home...',
      verifyEmailFailedTitle: 'Best\u00e4tigung fehlgeschlagen',
      verifyEmailFailedDetail: 'Der Best\u00e4tigungslink ist abgelaufen oder wurde bereits verwendet. Bitte fordern Sie einen neuen an.',
      verifyEmailResendSuccessInline: 'E-Mail gesendet! \u00dcberpr\u00fcfen Sie Ihren Posteingang.',
      verifyEmailDidntReceive: 'Keine E-Mail erhalten? Erneut senden',
      resendVerification: 'Best\u00e4tigungs-E-Mail erneut senden',
      resendVerificationSending: 'Wird gesendet...',
      resendVerificationSuccess: 'Best\u00e4tigungs-E-Mail gesendet',
      useAnotherEmail: 'Andere E-Mail-Adresse verwenden',
      resendCooldown: 'Erneut senden in {seconds}s',
      resendNewConfirmEmail: 'Neue Best\u00e4tigungs-E-Mail senden',
      invalidCredentials: 'E-Mail oder Passwort ist nicht richtig. Bitte prüfen und erneut versuchen.',
      emailNotVerified: 'E-Mail nicht best\u00e4tigt',
      emailNotVerifiedDetail: 'Bitte best\u00e4tigen Sie Ihre E-Mail-Adresse, um auf Home zuzugreifen.',
      mustAcceptTerms: 'Erforderlich \u2014 Sie m\u00fcssen die Bedingungen akzeptieren, um fortzufahren',
      accountSuspended:
        'Ihr Konto wurde gesperrt. Wenn Sie glauben, dass dies ein Fehler ist, antworten Sie auf die erhaltene E-Mail.',
      registrationLanguage: 'Ihre Sprache',
      registrationLanguageHint:
        'E-Mails, Onboarding und Oberfl\u00e4che verwenden diese Sprache. Die Wahl kann sp\u00e4ter nicht ge\u00e4ndert werden.',
      registrationLanguageAlertTitle: 'Sprache kann sp\u00e4ter nicht ge\u00e4ndert werden',
      registrationLanguageAlertMessage:
        'Die gew\u00e4hlte Sprache gilt f\u00fcr E-Mails, Onboarding und die gesamte App. Nach der Registrierung ist keine \u00c4nderung mehr m\u00f6glich.',
      passwordRequirementsTitle: 'Passwortanforderungen',
      passwordReqMinLength: 'Mindestens 10 Zeichen',
      passwordReqLowercase: 'Ein Kleinbuchstabe (a-z)',
      passwordReqUppercase: 'Ein Gro\u00dfbuchstabe (A-Z)',
      passwordReqDigit: 'Eine Ziffer (0-9)',
      passwordReqSymbol: 'Ein Sonderzeichen (zum Beispiel ! ? # %)',
      passwordMissingPrefix: 'Es fehlt: ',
      passwordMissingConjunction: ' und ',
      passwordMissingMinLength: 'mindestens 10 Zeichen',
      passwordMissingLowercase: 'ein Kleinbuchstabe',
      passwordMissingUppercase: 'ein Gro\u00dfbuchstabe',
      passwordMissingDigit: 'eine Ziffer',
      passwordMissingSymbol: 'ein Sonderzeichen (zum Beispiel ! ? # %)',
      passwordValid: 'G\u00fcltiges Passwort',
      passwordPwned:
        'Dieses Passwort steht in Listen kompromittierter Passw\u00f6rter: Bitte w\u00e4hlen Sie ein anderes',
      passwordWeakCharacters:
        'Das Passwort muss mindestens einen Kleinbuchstaben, einen Gro\u00dfbuchstaben, eine Ziffer und ein Sonderzeichen enthalten',
      passwordWeakGeneric: 'Das Passwort erf\u00fcllt nicht alle Sicherheitsanforderungen',
      showPassword: 'Passwort anzeigen',
      hidePassword: 'Passwort verbergen',
    },
    waitlist: {
      landingTitle: 'Auf die Warteliste',
      landingLead:
        'Registrieren Sie sich und treten Sie unserer Warteliste bei. Wir öffnen die Plattform schrittweise nach Anmeldedatum: Wenn Sie zu den Pionieren von Biography Library gehören möchten, melden Sie sich jetzt an.',
      landingBeta: 'Die Plattform ist in der Beta: Einige Teile funktionieren möglicherweise nicht korrekt.',
      alreadyHaveAccess: 'Haben Sie schon Zugang? Anmelden',
      holdingTitle: 'Sie stehen auf der Warteliste',
      holdingLead:
        'Wir öffnen den Zugang schrittweise, beginnend mit den frühesten Anmeldungen. Sie erhalten eine E-Mail, wenn Sie an der Reihe sind. Sie müssen sich nicht erneut registrieren.',
      registeredOn: 'Sie haben sich am {date} registriert.',
      holdingBeta: 'Die Plattform ist in der Beta: Einige Teile funktionieren möglicherweise nicht korrekt.',
      betaBanner: 'Biography Library ist in der Beta. Einige Teile funktionieren möglicherweise nicht korrekt.',
      localSaveBanner: 'Speichern Sie nach jeder Schreibsitzung eine Kopie auf Ihrem Computer.',
      exportHint: 'Öffnen Sie im Editor Export und laden Sie eine UTF-8-Textdatei und ein PDF herunter.',
      loginNotice:
        'Biography Library ist in der Beta. Einige Teile funktionieren möglicherweise nicht korrekt. Speichern Sie nach jeder Schreibsitzung eine Kopie auf Ihrem Computer. Öffnen Sie im Editor Export und laden Sie eine Textdatei und/oder ein PDF herunter.',
      loginNoticeClose: 'Verstanden',
    },
    accountSettings: {
      language: 'Sprache',
      languageLockedHint: 'Bei der Registrierung gew\u00e4hlt und nicht \u00e4nderbar.',
      appearance: 'Darstellung',
      fontSize: 'Schriftgröße',
      fontSizeSmall: 'Klein (90 %)',
      fontSizeNormal: 'Normal (100 %)',
      fontSizeLarge: 'Groß (115 %)',
      fontSizeExtraLarge: 'Sehr groß (130 %)',
      aiFeatures: 'KI-Funktionen',
      aiFeaturesDescription:
        'Echo und die Schreibwerkzeuge. Wenn Sie sie ausschalten, wird Echos Gedächtnis für alle Ihre Biografien gelöscht.',
      aiFeaturesPurgeRetry:
        'Die KI-Funktionen sind aus, aber Echos Gedächtnis konnte nicht vollständig gelöscht werden. Bitte erneut versuchen.',
      account: 'Konto',
      dangerZone: 'Gefahrenzone',
    },
    dashboard: {
      title: 'Meine Biografien',
      createBiography: 'Neue Biografie Erstellen',
      noBiographies: 'Beginnen Sie, Ihre Geschichte zu bewahren',
      noBiographiesSubtitle: 'Erstellen Sie Ihre erste Biografie, um zu beginnen',
      totalBiographies: 'Gesamte Biografien',
      wordsWritten: 'Geschriebene W\u00f6rter',
      completedSections: 'Abgeschlossene Abschnitte',
      lastUpdated: 'Zuletzt Aktualisiert',
      draft: 'Entwurf',
      sectionsComplete: 'Abschnitte Vollständig',
      finalVersion: 'Endversion',
      statusRemoved: 'Entfernt',
      private: 'Privat',
      family: 'Familie',
      public: '\u00d6ffentlich',
      welcome: 'Willkommen',
      yourWorkspace: 'Ihr Biografie-Arbeitsbereich',
      yourBiographies: 'Ihre Biografien',
      tryAgain: 'Erneut versuchen',
      drafts: 'Entw\u00fcrfe',
      status: 'Status',
      visibility: 'Sichtbarkeit',
      progress: 'Fortschritt',
      statusPublished: 'Veröffentlicht',
      statusUnderReview: 'In Prüfung',
      statusPdfDraft: 'PDF-Entwurf',
      statusLockedPendingScreening: 'Screening ausstehend',
      statusSuspendedPendingVerification: 'Ausgesetzt zur Prüfung',
      statusRevisionRequested: 'Überarbeitung angefordert',
      statusRevisionPendingReview: 'Überarbeitung in Prüfung',
      statusRevisionOverdue: 'Überarbeitung überfällig',
      underReviewMessage: 'Unser Team prüft Ihre Biografie. Sie werden über das Ergebnis informiert.',
      untitledBiography: 'Biografie ohne Titel',
      goToWorkspace: 'Zum Workspace',
      continueWriting: 'Weiter schreiben',
      startWriting: 'Beginnen',
      continueLastSection: 'Letzte Sektion Fortsetzen',
      updateAvailabilityMessage: 'Sie können Ihrer Biografie einmal im Jahr ein neues Kapitel hinzufügen, um zu erzählen, was sich in Ihrem Leben verändert hat.',
      oneBiographyLimit: 'Sie haben bereits eine Biografie. Jedes Konto ist auf eine Biografie beschränkt, um Fokus und Qualität zu bewahren.',
      nextChapterAvailableNow: 'Sie können jetzt ein neues Kapitel zu Ihrer Biografie hinzufügen.',
      nextChapterAvailableOn: 'Nächstes Kapitel verfügbar am {date}.',
      nextChapterCooldownDays: 'Noch {days} Tage bis zum nächsten Kapitel.',
    },
    biography: {
      newBiography: 'Neue Biografie',
      biographyTitle: 'Biografietitel',
      titlePlaceholder: 'z.B. Meine Geschichte — den Titel können Sie später ändern',
      selectLanguage: 'Inhaltssprache',
      privacyLevel: 'Datenschutzstufe',
      createButton: 'Biografie Erstellen',
      creating: 'Erstellen...',
      deleteTitle: 'Biografie L\u00f6schen',
      deleteMessage: 'Sind Sie sicher, dass Sie diese Biografie l\u00f6schen m\u00f6chten? Diese Aktion kann nicht r\u00fcckg\u00e4ngig gemacht werden.',
      deleting: 'L\u00f6schen...',
      sections: 'Abschnitte',
      todos: 'Aufgaben',
      notes: 'Notizen',
      aiSuggestions: 'KI-Vorschl\u00e4ge',
      aiTimeout: 'Die KI braucht zu lange. Bitte erneut versuchen.',
      shareLink: 'Link Teilen',
      export: 'Exportieren',
      exporting: 'Exportieren...',
      continueWriting: 'Weiterschreiben',
      untitled: 'Ohne Titel',
      updated: 'Aktualisiert',
      startDescription: 'Beginnen Sie eine neue Biografie, um eine Lebensgeschichte festzuhalten und zu bewahren.',
      onlyYouCanAccess: 'Nur Sie haben Zugriff',
      shareWithFamily: 'Mit verifizierten Familienmitgliedern teilen',
      anyoneWithLink: 'Jeder mit dem Link kann ansehen',
      enterTitle: 'Bitte geben Sie einen Titel ein',
      failedToCreate: 'Biografie konnte nicht erstellt werden',
      notFound: 'Biografie nicht gefunden.',
      returnToDashboard: 'Zurück zu Home',
      startWritingButton: 'Mit dem Schreiben beginnen',
      titleLabel: 'Titel',
      privacyLabel: 'Datenschutz',
      subjectNameLabel: 'Name des Protagonisten',
      subjectNamePlaceholder: 'z.B., Francesco Brignole',
      writerNameLabel: 'Name des Autors',
      writerNamePlaceholder: 'Ihr Name als Autor',
      writtenBy: 'Geschrieben von',
      memorialDetailsSubtitle: 'Wer ist das Thema dieser Biografie und wer schreibt sie?',
      addAuthorName: 'Autorennamen hinzufügen…',
    },
    writingModeOnboarding: {
      stepTitle: 'Wie möchten Sie schreiben?',
      stepSubtitle: 'Wählen Sie, wie Sie Ihre Biografie beginnen möchten. Sie können Ihre Inhalte jederzeit exportieren und erneut importieren.',
      writeHereTitle: 'In Biography Library schreiben',
      writeHereDescription: 'Verfassen Sie Ihre Biografie direkt hier. Wir führen Sie durch die Kapitel, oder Sie schreiben frei.',
      guidedChaptersLabel: 'Führen Sie mich durch die Kapitel',
      guidedChaptersDescription: 'Strukturierter Ansatz: Kindheit, Familie, Bildung, Karriere und mehr — ein Kapitel nach dem anderen.',
      freewritingLabel: 'Ich schreibe frei',
      freewritingDescription: 'Freies Schreiben. Keine feste Struktur. Schreiben oder diktieren Sie in Ihrem eigenen Stil.',
      importTitle: 'Einen vorhandenen Text importieren',
      importDescription: 'Sie haben bereits eine geschriebene Biografie oder ein Dokument. Importieren Sie es und nutzen Sie Biography Library als Archiv.',
      continueButton: 'Schreiben beginnen',
      backButton: 'Zurück',
    },
    modeSwitchWarning: {
      step1Title: 'Warnung: Das Wechseln des Modus löscht Ihre aktuellen Inhalte',
      step1Message: 'Wenn Sie von {from} zu {to} wechseln, wird der gesamte Text, den Sie in {from} geschrieben haben, dauerhaft gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.',
      step1Confirm: 'Ich verstehe, weiter',
      step2Title: 'Exportieren Sie Ihre Inhalte vor dem Wechsel',
      step2Message: 'Bevor Sie Ihre Inhalte in {from} löschen, empfehlen wir dringend, sie zu exportieren. Sie können sie dann in den neuen Modus reimportieren.',
      step2ExportButton: 'Inhalte jetzt exportieren (.txt und .docx)',
      step2SkipButton: 'Ich habe bereits eine Kopie, Export überspringen',
      step2Exporting: 'Exportieren...',
      step3Title: '{from}-Inhalte dauerhaft löschen?',
      step3Message: 'Sie sind dabei, alle Ihre {from}-Inhalte dauerhaft zu löschen. Dies kann nicht wiederhergestellt werden.',
      step3Checkbox: 'Ich verstehe, dass meine Inhalte gelöscht werden und dies nicht rückgängig gemacht werden kann.',
      step3Confirm: 'Löschen und Modus wechseln',
      step3Cancel: 'Inhalte behalten, zurückgehen',
      step3Deleting: 'Löschen...',
      fromSections: 'Abschnitte',
      fromFreeflow: 'freies Schreiben',
      toSections: 'Abschnitte',
      toFreeflow: 'freies Schreiben',
      goBack: 'Zurückgehen',
    },
    exportDialog: {
      title: 'Biografie exportieren',
      description: 'Wählen Sie das Format. Die ganze Seite wird exportiert.',
      exportReviewLocked: 'Der Export pausiert, solange die Biografie geprüft wird. Sie können ihn wieder laden, wenn die Prüfung fertig ist.',
      pdfPreview: 'PDF-Vorschau',
      previewAction: 'Vorschau',
      previewGenerating: 'Vorschau wird erstellt...',
      pdfNotice: 'Der PDF-Export ist erst verfügbar, wenn die Biografie abgeschlossen und genehmigt wurde. In der Zwischenzeit können Sie in den Formaten TXT, RTF und DOCX exportieren.',
      formatLabel: 'Exportformat',
      contentLabel: 'Inhaltsauswahl',
      allSections: 'Vollständige Biografie (alle Abschnitte)',
      completedSections: 'Nur abgeschlossene Abschnitte',
      customSections: 'Bestimmte Abschnitte auswählen',
      additionalOptions: 'Zusätzliche Optionen',
      separateFiles: 'In separate Dateien pro Abschnitt aufteilen (.zip-Archiv)',
      includeNotesTodos: 'Notizen und Erinnerungen einschließen',
      cancel: 'Abbrechen',
      export: 'Exportieren',
      exporting: 'Exportieren...',
      noSectionsError: 'Keine Abschnitte zum Exportieren.',
      exportError: 'Fehler beim Exportieren. Bitte erneut versuchen.',
      fontLoadError: 'Schriftart nicht verfügbar — Export abgebrochen. Bitte Seite neu laden und erneut versuchen.',
      pdfFormat: 'PDF - Vollständiges formatiertes Dokument',
      pdfB5Standard: 'PDF B5 (176×250mm)',
      txtFormat: 'TXT - Einfacher Text ohne Formatierung',
      rtfFormat: 'RTF - Text mit einfacher Formatierung',
      docxFormat: 'DOCX - Word-Dokument',
      emptySection: '(leer)',
      createdWith: 'Erstellt mit Biography Library',
      allRightsReserved: '© {year} alle Rechte vorbehalten',
      preface: 'Vorwort',
      epilogue: 'Nachwort',
      acknowledgements: 'Danksagung',
      specificCredits: 'Quellenangaben',
      backCoverDescription:
        'Diese Biografie wurde mit Biography Library erstellt, dem digitalen Archiv der menschlichen Erinnerung, das frei Werkzeuge anbietet, um die eigene Geschichte oder die eines geliebten Menschen zu erstellen und zu bewahren.',
      backCoverPropertyStatement:
        'Der Text dieser Biografie ist ausschließliches Eigentum des Autors, der alle Rechte behält, gegen jede unbefugte Nutzung vorzugehen, einschließlich der Nutzung für KI-Trainingszwecke.',
      backCoverAiStatement:
        'Biography Library untersagt die Nutzung von auf seinen Servern gehosteten Inhalten für Text-Mining, KI-Training oder maschinelles Lernen gemäß dem Schweizer Urheberrechtsgesetz (URG/LDA) und dem ausschließlichen Nutzungsrecht des Autors nach Schweizer Recht.',
      backCoverFooter: 'Biography Library · biographylibrary.org',
      rightsReserved: "Alle Rechte vorbehalten.",
      rightsLicensed: "Einige Rechte vorbehalten: {license}.",
      backCoverLicenseStatement: "Der Text dieser Biografie gehört der Person, die ihn geschrieben hat und ihn unter der oben genannten Lizenz teilt. Wer ihn verwendet, muss ihre Bedingungen einhalten; jede andere Nutzung erfordert die Erlaubnis des Autors. Lizenztext:",
      unprintableCharacters: "Das Buch kann diese Zeichen nicht drucken: {characters}. Im PDF fehlen sie, online und in den Word- und Textdateien bleiben sie erhalten.",
      photoUnavailable: "Ein Foto konnte nicht heruntergeladen werden, deshalb wurde das Buch nicht erstellt. Prüfen Sie die Verbindung und versuchen Sie es erneut. Falls es wieder geschieht, laden Sie das Foto im Bereich Fotos noch einmal hoch.",
      bookPartsUnavailable: "Widmung, Vorwort oder andere Teile des Buches konnten nicht gelesen werden, deshalb wurde das Buch nicht erstellt. Bitte versuchen Sie es erneut.",
      noCoverPhotoWarning: 'Ein Titelfoto ist erforderlich, um das PDF zu erstellen. Lade ein Foto hoch und markiere es als Titelbild im Fotos-Bereich.',
      pdfDraftNotice: 'Dies ist ein Entwurfs-PDF. Es spiegelt den aktuellen Stand der Biografie wider und ermöglicht es dir, Layout und Inhalt vor der Einreichung zur Überprüfung zu verifizieren.',
      draftIterationNone: 'Noch kein Entwurfs-PDF generiert. Beim Exportieren wird dein erster Entwurf erstellt.',
      pdfLayoutProofNotice: 'Dieses PDF ist ein Layout-Probedruck: Damit prüfst du Layout und Inhalt. Es wird nicht als Überprüfungsentwurf gespeichert und zählt nicht als Durchgang.',
      draftIterationCurrent: 'Entwurf {n} bereits generiert. Beim Exportieren wird Entwurf {next} erstellt.',
      draftIterationWarning: 'Du hast bereits {n} Entwurfs-PDFs generiert. Reiche die Biografie bald zur Überprüfung ein.',
      draftLimitReached: 'Du hast die maximale Anzahl an Entwurfs-PDFs für diese Biografie erreicht. Reiche zur Überprüfung ein, bevor du weitere erstellst.',
      draftPhaseRequiredBeforeDraft:
        'Starte zuerst die PDF-Prüfphase im Editor (PDF-Prüfung starten), bevor du Entwürfe mit Wasserzeichen herunterlädst.',
      finalDraftConfirmTitle: 'Dritten und letzten Entwurf generieren',
      finalDraftConfirmDescription: 'Dies ist dein dritter und letzter Entwurf. Nach diesem Export sind keine weiteren Entwurfsrevisionen möglich. Stelle sicher, dass deine Biografie bereit ist, bevor du fortfährst.',
      draftAiReviewTitle: 'Abschlussprüfung vor dem Druck',
      draftAiQuality: 'Qualität: {n}/5',
      draftAiUnavailable: 'Abschlussprüfung nicht verfügbar. Sie können das PDF trotzdem freigeben; die Konformitätsprüfung läuft getrennt.',
      draftAiSeverity3Block: 'Nur Hinweise — sie blockieren die Freigabe nicht. Über die Veröffentlichung entscheidet die Konformitätsprüfung.',
      draftAiStrengths: 'Stärken',
      draftAiSuggestions: 'Vorschläge',
      draftAiSuggestionNarrative: 'Erzählung',
      draftAiSuggestionCompleteness: 'Vollständigkeit',
      draftAiSuggestionClarity: 'Klarheit',
      draftAiSuggestionStyle: 'Stil',
      draftAiFeedbackUnavailable: 'Die Abschlussprüfung konnte für diesen Export nicht laufen.',
      draftRecordUnavailable: 'Dieser Entwurf konnte nicht registriert werden. Bitte erneut herunterladen.',
      preprintCheckHint: 'Wenn Sie fertig sind, führen Sie eine einzige Qualitätsprüfung am gesamten Text durch. Sie blockiert die Freigabe nicht.',
      preprintCheckAction: 'Abschlussprüfung vor dem Druck',
      preprintCheckRunning: 'Prüfung…',
      preprintCheckWaiting: 'Die Prüfung läuft — lassen Sie dieses Fenster geöffnet.',
      preprintAlreadyChecked: 'Diese Textfassung wurde bereits geprüft.',
      preprintLimitExhausted: 'Sie haben das Limit an Abschlussprüfungen für diese Biografie in den letzten 30 Tagen erreicht.',
      preprintPartOf: 'Teil {n} von {m}',
    },
    sectionTitles: {
      childhood: 'Kindheit und Frühe Jahre',
      family: 'Familienhintergrund',
      education: 'Bildung',
      career: 'Karriere und Arbeit',
      'life-events': 'Wichtige Lebensereignisse',
      relationships: 'Beziehungen und Liebe',
      challenges: 'Herausforderungen und Lektionen',
      passions: 'Leidenschaften und Hobbys',
      legacy: 'Verm\u00e4chtnis und Abschlie\u00dfende Gedanken',
      freeflow: 'Freier Fließtext',
      title_and_names: 'Titel und Namen',
      final_version: 'Endfassung',
      dedication: 'Widmung',
      epigraph: 'Epigraph',
      preface: 'Vorwort',
      epilogue: 'Nachwort',
      acknowledgements: 'Danksagungen',
      specific_credits: 'Spezielle Credits',
      photo_captions: 'Bildunterschriften',
      life_events: 'Lebensereignisse',
      relations: 'Beziehungen',
    },
    sections: {
      earlyYears: 'Fr\u00fche Jahre',
      family: 'Familienhintergrund',
      education: 'Bildung',
      career: 'Karriere',
      relationships: 'Beziehungen',
      achievements: 'Erfolge',
      challenges: 'Herausforderungen',
      hobbies: 'Hobbys & Interessen',
      legacy: 'Verm\u00e4chtnis',
      noContent: 'Dieser Abschnitt ist leer',
      noContentHint: 'Beginnen Sie zu schreiben oder verwenden Sie KI-Vorschl\u00e4ge zur Unterst\u00fctzung',
      startWriting: 'Beginnen Sie hier, Ihre Geschichte zu schreiben...',
    },
    ai: {
      suggestions: 'Vorschl\u00e4ge',
      improve: 'Text Verbessern',
      expand: 'Inhalt Erweitern',
      grammar: 'Grammatik Pr\u00fcfen',
      guidedPrompt: 'Schreibvorschl\u00e4ge Erhalten',
      generating: 'Generieren...',
      noSuggestions: 'W\u00e4hlen Sie einen Abschnitt, um KI-Vorschl\u00e4ge zu erhalten',
    },
    editor: {
      authorCheck: {
        show: 'Anzeigen',
        hide: 'Ausblenden',
        title: 'Einige Stellen vor der Veröffentlichung ansehen',
        intro: 'Die automatische Prüfung hat einige leichte Zweifel, deshalb ist Ihre Biografie noch nicht veröffentlicht. Sie können diese Stellen ändern und sie erneut senden oder darum bitten, dass eine Person sie so liest, wie sie ist.',
        photo: 'Foto',
        cover: 'Titelfoto',
        resend: 'Erneut senden',
        ask: 'Um Prüfung bitten',
        asked: 'Anfrage gesendet. Eine Person liest Ihre Biografie, und wir geben Ihnen Bescheid.',
        textChanged: 'Die Biografie hat sich seit der letzten Prüfung geändert. Senden Sie sie erneut.',
      },
      checkGrammar: 'Grammatik Pr\u00fcfen',
      needHelp: 'Hilfe n\u00f6tig?',
      summarize: 'Zusammenfassen',
      aiOn: 'KI An',
      aiOff: 'KI Aus',
      chars: 'Zeichen',
      startWritingAbout: 'Schreiben Sie \u00fcber',
      markAsTodo: 'Als Aufgabe markieren',
      grammarStyle: 'Grammatik und Stil',
      analyzingWithAi: 'Analyse mit KI...',
      lookingGood: 'Sieht gut aus!',
      noGrammarIssues: 'Keine Grammatik- oder Stilprobleme gefunden.',
      suggestionsFound: 'Vorschlag/Vorschl\u00e4ge gefunden',
      original: 'Original',
      suggestion: 'Vorschlag',
      accept: 'Annehmen',
      reject: 'Ablehnen',
      applied: 'Angewendet',
      dismissed: 'Verworfen',
      unsaved: 'Nicht gespeichert',
      saveFailed: 'Speichern fehlgeschlagen',
      todoItems: 'Aufgaben',
      signInForAi: 'Sie m\u00fcssen angemeldet sein, um KI-Funktionen zu nutzen. Bitte laden Sie die Seite neu.',
      failedGrammar: 'Grammatikpr\u00fcfung fehlgeschlagen',
      grammarUnavailableForLanguage: 'Die Grammatikprüfung ist für diese Sprache nicht verfügbar',
      selectParagraphForGrammar: 'Markieren Sie mit der Maus oder der Tastatur die Stelle, die geprüft werden soll, und drücken Sie dann erneut auf Grammatik prüfen. Nur der markierte Text wird an die KI gesendet: der Rest Ihres Textes wird nicht analysiert.',
      grammarSelectionTitle: 'Wählen Sie den zu prüfenden Text aus',
      grammarSelectionTooLong: 'Sie haben {count} Zeichen markiert; die Prüfung akzeptiert höchstens {max}. Markieren Sie eine kürzere Stelle, zum Beispiel einen Absatz, und versuchen Sie es erneut. Es wurde nichts an die KI gesendet.',
      grammarSelectionGotIt: 'Verstanden',
      grammarApplyFailed: 'Ich konnte diese Korrektur nicht anwenden: Der Text hat sich geändert oder die Stelle ist nicht mehr markiert. Markieren Sie sie erneut und prüfen Sie noch einmal, oder ändern Sie von Hand.',
      editorMode: 'Editor-Modus',
      conversationMode: 'Konversationsmodus',
      publishedChapterNotice: 'Dieses Kapitel ist veröffentlicht und kann nicht bearbeitet werden.',
      freeFlowTab: 'Eine Seite',
      sectionsTab: 'Kapitel',
      chaptersEmpty: 'Kapitel erscheinen hier, wenn Sie einen Kapiteltitel setzen.',
      addChapter: 'Kapitel hinzufügen',
      newChapterTitle: 'Kapitel',
      tools: 'Werkzeuge',
      freeFlowReadOnly: 'Die Seite (nur lesen)',
      importFreeFlowHint: 'Fügen Sie den Text so ein, wie er ist, oder laden Sie ihn hoch. Überschriften werden Kapitel, auf einer einzigen Seite. Er wird nicht in feste Lebensabschnitte zerlegt.',
      importSaveTo: 'Speichern in',
      importDestinationFreeFlow: 'Die Seite',
      importFieldNotEmpty: 'Dieses Feld enthält bereits Text. Was möchten Sie tun?',
      importReplace: 'Ersetzen',
      importAddAtEnd: 'Am Ende hinzufügen',
      exportModeFreeFlow: 'Die ganze Seite wird exportiert.',
      exportModeSections: 'Die ganze Seite wird exportiert.',
      bookStructureTitle: 'Buchstruktur',
      bookStructureAuthorCopyrightPage:
        'Kurze Autoren-/Copyright-Seite vor dem Titelblatt einfügen (PDF). Der vollständige Rechtstext bleibt auf der Rückseite.',
      bookStructureAuthorCopyrightPageShort: 'Copyright-Seite des Autors',
      bookStructureFrontMatter: 'Vorspann',
      bookStructureBackMatter: 'Nachspann',
      bookStructureDedication: 'Widmung',
      bookStructureEpigraph: 'Epigraph',
      bookStructureEpigraphQuote: 'Zitat',
      bookStructureEpigraphSource: 'Quellenangabe',
      bookStructurePreface: 'Vorwort / Incipit',
      bookStructureEpilogue: 'Epilog',
      bookStructureAcknowledgements: 'Danksagungen',
      bookStructureCredits: 'Spezifische Credits',
      bookStructureDedicationPlaceholder: 'z.B. «Meiner Mutter»',
      bookStructureEpigraphQuotePlaceholder: 'Zitattext…',
      bookStructureEpigraphSourcePlaceholder: 'Autor, Quelle…',
      bookStructurePrefacePlaceholder: 'Vorwort schreiben…',
      bookStructureEpiloguePlaceholder: 'Epilog schreiben…',
      bookStructureAcknowledgementsPlaceholder: 'Danksagungen schreiben…',
      bookStructureCreditPlaceholder: 'Spezifische Credits…',
      importNoticeSectionsMode: 'Der Text kommt auf die eine Seite. Ist schon Text da, werden Sie gefragt, ob er ersetzt oder unten angefügt wird.',
      importNoticeFreeflowMode: 'Der Text kommt so in die Biografie, wie er ist, mit Fett, Kursiv und Anführungszeichen. Überschriften werden zu Kapiteln in der Seitenleiste.',
      importConflictQuestion: 'Es gibt schon Text. Ersetzen oder den neuen Text unten anfügen?',
      notSavedYet: 'Noch nicht gespeichert: Wir versuchen es automatisch erneut. Lass dieses Fenster offen.',
      importFreeFlowReplace: 'Ersetzen',
      importFreeFlowAppend: 'Unten anfügen',
      bookStructureMainText: 'Haupttext',
      bookStructureImportText: 'Text importieren',
      bookStructureImportTitle: 'Haupttext importieren',
      bookStructureImportDescription: 'Fügen Sie Ihren Text ein oder laden Sie eine .txt-Datei hoch. Dadurch wird der aktuelle Hauptinhalt ersetzt.',
      bookStructureImportPaste: 'Text einfügen',
      bookStructureImportPastePlaceholder: 'Fügen Sie Ihren Text hier ein…',
      bookStructureImportOrFile: 'oder Datei hochladen',
      bookStructureImportSelectFile: '.txt-Datei auswählen',
      bookStructureImportConfirm: 'Importieren',
      bookStructureImportReplaceWarning: 'Der Haupttext enthält bereits Inhalt. Beim Importieren wird er ersetzt. Sind Sie sicher?',
      bookStructureImportReplace: 'Ja, ersetzen',
      bookStructureImportCancel: 'Abbrechen',
      noChaptersWarning: 'Es gibt noch keine Kapiteltitel. Das Buch bleibt ein Stück. Ein Titel kann später gesetzt werden.',
      revisionRequired: 'Überarbeitung erforderlich. Der Prüfer hat Folgendes markiert:',
      screeningTextChanged: 'Der Text hat sich während der Prüfung geändert und wurde deshalb nicht veröffentlicht. Das Prüfteam sieht ihn sich an.',
      screeningTooLong: 'Die automatische Prüfung hat den Text nicht vollständig erfasst; eine Person prüft ihn vor der Veröffentlichung.',
      loadTextLostReadOnly:
        'Der gespeicherte Text stimmt nicht mit dem überein, den der Editor wiederhergestellt hat. Nichts ist verloren. Laden Sie die Seite neu; wenn es wieder vorkommt, schreiben Sie an den Support.',
      textLockedForStatus: 'Der Text kann nicht geändert werden, solange sich die Biografie in diesem Zustand befindet.',
      reopenForNewChapter: 'Für ein neues Kapitel wieder öffnen',
      reopenDialogTitle: 'Biografie wieder öffnen?',
      reopenDialogBody: 'Solange Sie am neuen Kapitel schreiben, ist Ihre Biografie nicht veröffentlicht: Sie verschwindet aus dem öffentlichen Katalog und von ihrer öffentlichen Seite, bis die neue Version die Prüfung besteht und erneut veröffentlicht wird.',
      reopenConfirm: 'Wieder öffnen',
      reopenCancel: 'Veröffentlicht lassen',
      reopenDone: 'Ihre Biografie ist wieder zur Bearbeitung geöffnet.',
      reopenCooldownToast: 'Das nächste Kapitel kann erst nach der Wartezeit geschrieben werden.',
      revisionFlaggedPassages: 'Markierte Passagen',
      revisionReviewerNote: 'Hinweis des Prüfers',
      revisionDismiss: 'Schließen',
      publicationStartPdfButton: 'PDF-Prüfung starten',
      publicationPdfDraftHint:
        'Laden Sie bis zu drei PDFs mit Wasserzeichen über Export herunter, und genehmigen Sie dann die Endversion für das automatische Screening.',
      publicationApproveFinalButton: 'End-PDF genehmigen & Screening starten',
      publicationExportPdf: 'PDF exportieren',
      publicationLegacySubmitHint:
        'Für den vollen druckfertigen Ablauf (PDF-Entwürfe → automatisches Screening) bereiten Sie zuerst oben in Schritt 1 die Endfassung vor: danach erscheint „PDF-Prüfung starten“. Sie können hier weiterhin zur schnelleren Prüfung ohne PDF-Phase einreichen.',
      reviewPublication: {
        menuItem: 'Überprüfung & Veröffentlichung',
        title: 'Überprüfung & Veröffentlichung',
        description:
          'Schließen Sie den Überprüfungsablauf ab und veröffentlichen Sie Ihre Biografie mit druckfertigem PDF-Export.',
        incompleteMessage:
          'Das Blatt ist noch leer. Schreiben oder importieren Sie die Biografie, bevor Sie Überprüfung und Veröffentlichung starten.',
        freeflowEmptyHint:
          'Fügen Sie Ihren Biografietext im Editor hinzu, bevor Sie mit Überprüfung und Veröffentlichung beginnen.',
        statusUnderReview: 'In Überprüfung',
        statusLockedPendingScreening: 'Screening läuft',
        underReviewHint:
          'Ihre Biografie wird überprüft. Kehren Sie hierher zurück, wenn die Überprüfung abgeschlossen ist, um mit dem PDF-Export fortzufahren.',
        lockedPendingScreeningHint:
          'Ihr finales PDF wurde genehmigt und das automatische Screening läuft. Sie werden benachrichtigt, wenn es abgeschlossen ist.',
        screeningPendingHint:
          'Die Analyse läuft. Sie können diese Seite schließen: wir schreiben Ihnen, sobald sie fertig ist. Wenn Sie nach zwanzig Minuten nichts gehört haben, öffnen Sie die Seite erneut: dann können Sie die Analyse wiederholen.',
        revisionFlaggedHint:
          'Einige Passagen wurden markiert. Bearbeiten Sie die hervorgehobenen Abschnitte im Editor und senden Sie erneut zum Screening, wenn Sie bereit sind.',
        stepChapterOrderTitle: 'Endfassung vorbereiten',
        stepChapterOrderDesc:
          'Fassen Sie Ihre Kapitel in chronologischer Reihenfolge zur Endfassung zusammen, die Sie als PDF prüfen.',
        stepChapterOrderButton: 'Endfassung vorbereiten',
        stepFreeflowPrepareTitle: 'Endtext für PDF vorbereiten',
        stepFreeflowPrepareDesc:
          'Speichern Sie den Text auf der Seite als Endfassung, um PDF-Entwürfe mit Wasserzeichen zu starten.',
        stepFreeflowPrepareButton: 'Endtext vorbereiten',
        stepSubmitTitle: 'Schnelleinreichung (Legacy)',
        stepSubmitDesc:
          'Überspringen Sie die PDF-Entwurfsphase und senden Sie direkt zum automatischen Screening. Für druckfertige PDFs nutzen Sie zuerst die Schritte oben.',
        stepSubmitButton: 'Zur Überprüfung einreichen',
        stepPdfDraftTitle: 'PDF-Prüfung starten',
        stepPdfDraftDesc:
          'Erstellen Sie PDF-Entwürfe mit Wasserzeichen, prüfen Sie Layout und Cover und genehmigen Sie die Endversion.',
        stepPdfDraftButton: 'PDF-Prüfung starten',
        stepExportTitle: 'PDF-Entwurf exportieren',
        stepExportDesc: 'Laden Sie Ihren PDF-Entwurf mit Wasserzeichen herunter und prüfen Sie die Vorschau vor der endgültigen Freigabe.',
        stepExportButton: 'Export öffnen',
        stepApproveTitle: 'Endgültiges PDF genehmigen',
        stepApproveDesc: 'Bestätigen Sie, dass das PDF bereit ist, und starten Sie das automatische Inhalts-Screening.',
        stepApproveButton: 'Genehmigen & Screening starten',
        approveDisabledHint:
          'Exportieren Sie mindestens einen PDF-Entwurf mit Wasserzeichen, bevor Sie genehmigen. Öffnen Sie Export, um Ihren ersten Entwurf zu erstellen.',
        approveAiPendingHint:
          'Warten Sie nach dem Export auf die KI-Entwurfsprüfung oder exportieren Sie bei Bedarf einen neuen Entwurf.',
        backToWriting: 'Zurück zum Schreiben',
        backToWritingDone: 'Die Biografie ist wieder ein Entwurf. Die PDF-Prüfung beginnt von vorn.',
        textChanged: 'Der Text hat sich geändert, während das PDF vorbereitet wurde, deshalb wurde es nicht genehmigt. Bitte prüfen und erneut genehmigen.',
        finalPdfFailed: 'Das endgültige PDF konnte nicht erstellt werden. Bitte versuchen Sie es erneut.',
        approveAiSuggestionsHint:
          'Die KI hat in Export Verbesserungen vorgeschlagen. Sie können trotzdem genehmigen, wenn Sie mit diesem Entwurf zufrieden sind.',
        severity3BlockHint:
          'Dieser Entwurf enthält kritische Probleme, die von der KI markiert wurden. Prüfen Sie das Feedback und exportieren Sie einen neuen Entwurf, bevor Sie genehmigen.',
        publishedTitle: 'Veröffentlicht',
        publishedDesc: 'Ihre Biografie hat das Screening bestanden. Sie können das finale PDF jederzeit exportieren.',
        draftProgress: 'Entwürfe erstellt: {count}',
      },
    },
    formatting: {
      bold: 'Fett',
      italic: 'Kursiv',
      underline: 'Unterstrichen',
      strikethrough: 'Durchgestrichen',
      superscript: 'Hochgestellt',
      subscript: 'Tiefgestellt',
      alignLeft: 'Linksbündig',
      alignCenter: 'Zentriert',
      alignRight: 'Rechtsbündig',
      alignJustify: 'Blocksatz',
      heading1: 'Überschrift 1',
      chapterTitle: 'Kapiteltitel',
      heading2: 'Überschrift 2',
      heading3: 'Überschrift 3',
      paragraph: 'Absatz',
      bulletList: 'Aufzählung',
      numberedList: 'Nummerierte Liste',
      increaseIndent: 'Einzug Vergrößern',
      decreaseIndent: 'Einzug Verkleinern',
      quote: 'Zitat',
      horizontalRule: 'Horizontale Linie',
      separator: 'Trenner',
      clearFormatting: 'Formatierung Entfernen',
      menu: 'Stil',
      styleBold: 'Fett',
      styleItalic: 'Kursiv',
      styleTitle: 'Titel',
      styleBullet: 'Liste •',
      styleNumber: 'Liste #',
      styleQuote: 'Zitat',
    },
    conversation: {
      finishSection: 'Diesen Abschnitt beenden',
      send: 'Senden',
      draftGenerated: 'Entwurf erfolgreich generiert!',
      switchToEditorToRefine: 'Wechseln Sie in den Editor-Modus, um Ihren Text zu verfeinern.',
    },
    status: {
      biographyCompleted: 'Biografie Abgeschlossen',
      markedComplete: 'Diese Biografie ist als abgeschlossen markiert',
      draftBiography: 'Biografie-Entwurf',
      markCompleteWhenFinished: 'Als abgeschlossen markieren, wenn fertig',
      markComplete: 'Als Abgeschlossen Markieren',
      markIncomplete: 'Zur Bearbeitung öffnen',
      sectionCompletedHint: 'Dieser Abschnitt ist als abgeschlossen markiert. Klicken Sie auf «Zur Bearbeitung öffnen», um ihn erneut zu bearbeiten.',
      markAsDraft: 'Als Entwurf Markieren',
      updating: 'Aktualisierung...',
      confirmCompleteTitle: 'Biografie als Abgeschlossen markieren?',
      confirmCompleteMessage: 'Sind Sie sicher, dass Sie diese Biografie als abgeschlossen markieren m\u00f6chten? Nach Abschluss sollten Sie sie mit mindestens einem Familienmitglied oder Testamentsvollstrecker teilen, um ihre Erhaltung sicherzustellen.',
    },
    voice: {
      startRecording: 'Aufnahme Starten',
      stopRecording: 'Aufnahme Stoppen',
      recording: 'Aufnahme...',
      transcribing: 'Transkribieren...',
      notSupported: 'Sprachaufnahme wird in diesem Browser nicht unterst\u00fctzt. Bitte verwenden Sie Chrome, Edge oder Safari.',
      permissionDenied: 'Mikrofonzugriff verweigert. Bitte aktivieren Sie die Mikrofonberechtigungen in Ihren Browsereinstellungen und laden Sie die Seite neu.',
      record: 'Aufnehmen',
      clearTranscript: 'Transkription l\u00f6schen',
      microphoneDenied: 'Mikrofonzugriff verweigert.',
      noSpeechDetected: 'Keine Sprache erkannt. Versuchen Sie es erneut.',
      voiceNetworkError: 'Netzwerkfehler. \u00dcberpr\u00fcfen Sie Ihre Verbindung.',
      voiceServiceUnavailable: 'Sprachdienst nicht verf\u00fcgbar.',
      microphoneNotFound: 'Kein Mikrofon gefunden.',
      voiceUnknownError: 'Spracherkennungsfehler. Versuchen Sie es erneut.',
      voiceNotSupported: 'Spracheingabe wird in diesem Browser nicht unterst\u00fctzt. Versuchen Sie Chrome oder Edge.',
    },
    share: {
      publicLink: '\u00d6ffentlicher Link',
      copyLink: 'Link Kopieren',
      linkCopied: 'Link Kopiert',
      generateLink: 'Freigabelink Generieren',
      generating: 'Generieren...',
      shareDescription: 'Generieren Sie einen teilbaren Link f\u00fcr diese Biografie',
      publicViewDescription: 'Jeder mit diesem Link kann die Biografie ansehen',
      familyViewDescription: 'Teilen Sie diesen Link mit Familienmitgliedern',
      copied: 'Kopiert',
      copy: 'Kopieren',
      visibilityDialogSubtitle: 'Wählen Sie, wer diese Biografie lesen kann. Standardmäßig ist sie privat.',
      privateModeDescription:
        'Nur Sie können diese Biografie beim Schreiben und in Ihrem persönlichen Archiv lesen. Sie erscheint weder im öffentlichen Katalog noch über geteilte Links.',
      familyModeDescription:
        'Jeder, der den untenstehenden Link besitzt, kann die Biografie lesen, ohne ein Konto zu benötigen oder sich anzumelden. Sie erscheint nicht im öffentlichen Katalog.',
      publicModeDescription:
        'Nach der Veröffentlichung erscheint die Biografie im öffentlichen Katalog und kann von jedem unter der von Ihnen gewählten offenen Lizenz gelesen werden.',
      defaultBadge: 'Standard',
    },
    view: {
      accessDenied: 'Zugriff Verweigert',
      notAvailable: 'Diese Biografie ist nicht zur Ansicht verf\u00fcgbar.',
      returnHome: 'Zur Startseite',
      downloadPdf: 'PDF Herunterladen',
      downloadRtf: 'RTF herunterladen',
      downloadTxt: 'TXT herunterladen',
      downloadDocx: 'DOCX herunterladen',
      by: 'Von',
      writtenBy: 'Geschrieben von',
      preservingStories: 'Denn jedes Leben verdient es, in Erinnerung zu bleiben',
      tokenMissing: 'Zugriffstoken fehlt',
      notFoundOrDenied: 'Biografie nicht gefunden oder Zugriff verweigert',
      biographyPrivate: 'Diese Biografie ist privat',
      archivedBanner: 'Diese Biografie wurde archiviert.',
      provisionalMark: 'In den ersten 30 Tagen',
      pioneerNote: 'Dies ist eine der ersten 10.000 Biografien, die mit Biography Library bewahrt werden',
      publishedOn: 'Ver\u00f6ffentlicht',
      reportButton: 'Melden',
      reportModalTitle: 'Diese Biografie melden',
      reportModalSubtitle: 'Helfen Sie uns, die Bibliothek sicher und korrekt zu halten.',
      reportTypeLabel: 'Grund der Meldung',
      reportTypePlaceholder: 'Grund ausw\u00e4hlen...',
      reportDescriptionLabel: 'Zus\u00e4tzliche Details (optional)',
      reportDescriptionPlaceholder: 'Weiteren Kontext angeben...',
      reportSubmit: 'Meldung absenden',
      reportSubmitting: 'Wird gesendet...',
      reportSuccess: 'Meldung erhalten. Unser Team wird sie pr\u00fcfen.',
      reportError: 'Ein Fehler ist aufgetreten. Bitte erneut versuchen.',
      reportTypeLevel1: 'Sch\u00e4dlicher oder illegaler Inhalt',
      reportTypeLevel2: 'Hassrede oder Bel\u00e4stigung',
      reportTypeLivingPerson: 'Diese Person lebt noch',
      reportTypeRightToOblivion: 'Meine pers\u00f6nlichen Daten l\u00f6schen',
      reportTypeImpersonation: 'Falsche Identit\u00e4t',
      reportTypeCopyright: 'Urheberrechtsverletzung',
      reportTypeOther: 'Sonstiges',
      reportTypeIllegalContent: 'Illegaler Inhalt',
      reportTypeSensitivePersonalData: 'Sensible personenbezogene Daten',
      reportTypeDefamation: 'Verleumdung',
      reportRateLimited: 'Zu viele Meldungen. Bitte warten Sie eine Stunde und versuchen Sie es erneut.',
      writtenIn: 'Geschrieben in {language}',
      contentRightsNoticeAriaLabel: 'Hinweis zu Urheberrecht und KI-Nutzung',
      contentRightsNoticeParagraph1:
        'Der Text dieser Biografie ist ausschliessliches Eigentum der Autorin oder des Autors, die oder der jedes Recht behält, gegen jede unbefugte Nutzung vorzugehen, einschliesslich der Nutzung zum Training von KI-Systemen.',
      contentRightsNoticeParagraph2:
        'Biography Library untersagt die Nutzung der auf seinen Servern gehosteten Inhalte für Text Mining, KI-Training oder Machine Learning gemäss dem schweizerischen Urheberrechtsgesetz (URG) und dem ausschliesslichen Nutzungsrecht der Autorin oder des Autors nach schweizerischem Recht.',
      pdfOriginalLanguage: 'PDF, TXT und DOCX nur in der Originalsprache verfügbar ({language})',
      downloadsUnavailable:
        'Word- und Text-Downloads sind für diese Biografie nicht verfügbar. Sie können weiterhin die PDF-Schaltfläche oben verwenden.',
      languageNameEn: 'Englisch',
      languageNameIt: 'Italienisch',
      languageNameFr: 'Französisch',
      languageNameDe: 'Deutsch',
      galleryPhotos: 'Fotos',
      galleryLightboxTitle: 'Fotogalerie',
      galleryLightboxPrevious: 'Vorheriges Foto',
      galleryLightboxNext: 'Nächstes Foto',
      galleryPhotoCounter: 'Foto {current} von {total}',
      galleryOpenPhoto: 'Foto anzeigen: {caption}',
      readIn: 'Lesen auf',
      originalEdition: 'Original',
    },
    footer: {
      supportUs: 'Unterstützen',
      hostedInSwitzerland: 'Biography Library - Gehostet in der Schweiz',
      termsOfService: 'AGB',
      privacyPolicy: 'Datenschutz',
      cookiePolicy: 'Cookies',
      credits: 'Impressum',
      umIdentifier: 'UM-Kennung',
    },
    helpDialog: {
      title: 'Hilfe',
      description: 'Fragen Sie Echo, oder laden Sie das Plattformhandbuch herunter, um es offline zu lesen oder in einen KI-Assistenten zu laden.',
      askEcho: 'Echo fragen',
      requestAccess: 'Zugang anfordern',
      downloadManual: 'Handbuch herunterladen',
      downloadHint: 'Markdown-Datei. Sie können sie auf dem Computer öffnen oder in jeden KI-Assistenten laden.',
      downloadEn: 'Englisches Handbuch herunterladen',
      englishFallback: 'Englisch',
      manualVersion: 'Version {version} — {date}',
      openAria: 'Hilfe öffnen',
    },
    trustedDevices: {
      title: 'Verbundene Geräte',
      stay: 'Auf diesem Gerät angemeldet bleiben',
      stayDescription: '12 Monate ohne Passwort, bei jeder Nutzung verlängert. Nur auf einem persönlichen Gerät.',
      iphoneHint: 'Auf iPhone und iPad fügen Sie die App zuerst zum Home-Bildschirm hinzu und melden sich dann dort an.',
      unknown: 'Gerät',
      lastUsed: 'Zuletzt verwendet: {date}',
      disconnect: 'Trennen',
      disconnected: 'Gerät getrennt. Es kann noch höchstens eine Stunde geöffnet bleiben.',
      signOutEverywhere: 'Auf allen Geräten abmelden',
      signOutEverywhereDescription: 'Hilfreich, wenn Sie ein Telefon verloren haben. Zum Anmelden brauchen Sie wieder das Passwort.',
      failed: 'Das hat nicht geklappt. Prüfen Sie die Verbindung und versuchen Sie es erneut.',
      staffNotAllowed: 'Für Team-Konten nicht verfügbar.',
    },
    audioImport: {
      button: 'Audioaufnahme auswählen',
      tellButton: 'Eine vorhandene Aufnahme verwenden',
      hint: 'Sprachnachrichten und Aufnahmen vom Telefon, bis zu 2 Stunden. Daraus wird ein Text, den Sie lesen, bevor Sie ihn behalten.',
      privacy: 'Die Aufnahme wird auf unserem Server umgewandelt und von Infomaniak in der Schweiz in Text übertragen. Wir bewahren den Ton nicht auf.',
      title: 'Ich mache aus Ihrer Aufnahme einen Text',
      keepOpen: 'Eine lange Aufnahme braucht einige Minuten. Lassen Sie diese Seite offen.',
      sending: 'Aufnahme wird gesendet: {percent} %',
      preparing: 'Aufnahme wird vorbereitet…',
      writing: 'Ich schreibe die Worte auf…',
      writingPart: 'Ich schreibe die Worte auf: Teil {n} von {total}',
      oneAtATime: 'Wählen Sie jeweils nur eine Aufnahme.',
      errors: {
        not_audio: 'Ich kann diese Datei nicht öffnen. Wählen Sie eine Audioaufnahme, zum Beispiel M4A, MP3 oder WAV.',
        too_long: 'Diese Aufnahme ist länger als 2 Stunden. Teilen Sie sie und importieren Sie ein Stück nach dem anderen.',
        too_big: 'Diese Datei ist zu gross: Die Grenze liegt bei 300 MB.',
        busy: 'Im Moment werden zu viele Aufnahmen vorbereitet. Versuchen Sie es in einigen Minuten erneut.',
        network: 'Die Verbindung brach ab, bevor die Aufnahme ankam. Prüfen Sie sie und wählen Sie die Datei erneut.',
        unauthorized: 'Ihre Sitzung ist abgelaufen. Melden Sie sich erneut an und wählen Sie die Datei noch einmal.',
        ai_off: 'Um eine Aufnahme in Text umzuwandeln, schalten Sie in den Einstellungen die KI-Funktionen ein.',
        failed: 'Die Aufnahme konnte nicht vorbereitet werden. Bitte wählen Sie sie erneut.',
      },
    },
    tell: {
      modeSimple: 'Erzählen',
      modeSimpleDetail: 'Vereinfachter Modus',
      modeExpert: 'Schreiben und erzählen',
      modeExpertDetail: 'Expertenmodus',
      modeTitle: 'Modus',
      switchToExpert: 'Zu «Schreiben und erzählen» wechseln',
      backHome: 'Zurück zu Home',
      back: 'Zurück',
      locked: 'Diese Geschichte kann im Moment nicht geändert werden. Wer Ihnen hilft, kann sie in «Schreiben und erzählen» prüfen.',
      aiOff: 'Um Ihre Stimme zu verwenden, schalten Sie die KI-Funktionen in den Einstellungen ein.',
      loadFailed: 'Ihre Geschichten lassen sich nicht öffnen. Vielleicht fehlt die Verbindung.',
      saveFailed: 'Nicht gespeichert. Prüfen Sie die Verbindung und versuchen Sie es erneut: Ihre Worte sind noch da.',
      firstTitle: 'Beginnen wir mit Ihrer Kindheit?',
      firstDetail: 'Ich stelle eine Frage nach der anderen. Sie antworten laut, und ich schreibe Ihre Worte auf.',
      memorialFirstTitle: 'Beginnen wir mit der Kindheit dieses Menschen?',
      memorialFirstDetail: 'Ich stelle eine Frage nach der anderen. Erzählen Sie, was Sie wissen oder woran Sie sich erinnern, und ich schreibe Ihre Worte auf. Wenn Sie etwas nicht wissen, wählen Sie eine andere Frage.',
      resumeTitle: 'Letztes Mal erzählten Sie mir von: {theme}',
      resumeDetail: 'Machen wir dort weiter?',
      allDone: 'Sie haben alle Fragen beantwortet.',
      allDoneDetail: 'Danke. Sie können Ihre Geschichten jederzeit wieder lesen.',
      begin: 'Beginnen wir',
      continue: 'Weiter',
      chooseTopic: 'Thema wählen',
      changeTopic: 'Thema wechseln',
      readStories: 'Biografie lesen',
      listen: 'Frage anhören',
      tell: 'Erzählen',
      anotherQuestion: 'Eine andere Frage',
      listening: 'Ich höre zu',
      paused: 'Pause',
      takeYourTime: 'Lassen Sie sich Zeit. Ihre Stimme wird auf diesem Gerät gespeichert.',
      almostOver: 'Fast eine Stunde ist vorbei. Sie können aufhören und mit einer neuen Geschichte weitermachen.',
      finished: 'Ich bin fertig',
      pause: 'Pause',
      resume: 'Fortsetzen',
      writing: 'Ich schreibe Ihre Worte auf',
      writingDetail: 'Einen Moment. Ihre Geschichte ist sicher.',
      yourWords: 'Hier sind Ihre Worte',
      keep: 'Gut so',
      addMore: 'Etwas hinzufügen',
      tellAgain: 'Noch einmal erzählen',
      redoTitle: 'Möchten Sie löschen und neu beginnen?',
      redoDetail: 'Die Worte, die Sie jetzt sehen, gehen verloren.',
      redoNo: 'Nein, behalten',
      redoYes: 'Ja, neu beginnen',
      thanks: 'Danke.',
      savedDetail: 'Ihre Geschichte steht nun in Ihrer Biografie.',
      enoughToday: 'Genug für heute',
      themeDone: 'Hier haben Sie alles beantwortet.',
      themeDoneDetail: 'Die Fragen zu «{theme}» sind fertig. Wählen wir ein anderes Thema?',
      topicsTitle: 'Worüber sprechen wir?',
      progress: '{done} von {total}',
      otherChapter: 'Weitere Geschichten',
      openingText: 'Anfang',
      readTitle: 'Was möchten Sie lesen?',
      wholeBook: 'Die ganze Biografie',
      nextChapter: 'Nächstes Kapitel',
      readAloud: 'Vorlesen',
      stopReading: 'Anhalten',
      change: 'Ändern',
      changeTitle: 'Was möchten Sie tun?',
      fixError: 'Einen Fehler korrigieren',
      fixAsk: 'Sagen Sie mir, was ich ändern soll, auch mehrere Dinge auf einmal. Zum Beispiel: «Es war Locarno, nicht Lugano». Oder sagen Sie den Satz so, wie er sein soll.',
      fixMore: 'Noch etwas korrigieren',
      fixRemoved: 'Dieser Teil wird entfernt.',
      readFailed: 'Ich kann gerade nicht vorlesen. Prüfen Sie die Verbindung und versuchen Sie es noch einmal.',
      addToAsk: 'Fügen Sie hinzu, was Sie möchten.',
      retellAsk: 'Erzählen Sie es noch einmal, auf Ihre Art.',
      fixWorking: 'Ich bereite die Korrektur vor',
      fixTitle: 'Soll ich es so ändern?',
      fixBefore: 'Vorher',
      fixAfter: 'Nachher',
      fixAgain: 'Noch einmal sagen',
      fixLeave: 'So lassen, wie es war',
      fixNone: 'Ich habe nicht verstanden, was ich korrigieren soll.',
      fixFailed: 'Die Korrektur hat nicht geklappt. Versuchen Sie es erneut.',
      fixLimit: 'Die verfügbaren Korrekturen sind aufgebraucht. Versuchen Sie es morgen wieder.',
      fixTooLong: 'Dieser Text ist zu lang, um ihn mit der Stimme zu korrigieren. Wer Ihnen hilft, kann es in «Schreiben und erzählen» tun.',
      textChanged: 'Dieser Text hat sich inzwischen geändert. Gehen Sie zurück und öffnen Sie das Kapitel erneut.',
      textChangedDraft: 'Der Text hat sich inzwischen geändert. Wenn Sie «Gut so» wählen, werden Ihre Worte als neue Geschichte hinzugefügt.',
      remove: 'Diese Geschichte löschen',
      removeConfirm: 'Diese Geschichte aus der Biografie löschen?',
      removeNo: 'Nein, behalten',
      removeYes: 'Ja, löschen',
      textSize: 'Schriftgrösse',
      sizeLarge: 'Gross',
      sizeLarger: 'Grösser',
      sizeLargest: 'Sehr gross',
      contrast: 'Stärkerer Kontrast',
      done: 'Fertig',
    },
    acceptance: {
      title: 'Wir haben die Datenschutzerklärung und die Nutzungsbedingungen aktualisiert',
      intro: 'Um fortzufahren, lesen Sie bitte, was sich ändert, und stimmen Sie zu.',
      points: [
        'Eine nie veröffentlichte Biografie soll innerhalb von 6 Monaten abgeschlossen werden. Für Ihre bestehenden Biografien beginnen die 6 Monate heute.',
        'Nach Ablauf wählen Sie: für alle veröffentlichen, mit Personen teilen, die den Link haben, oder einmalig 6 weitere Monate nehmen. Ohne Ihre Wahl wird sie pausiert: Sie können sie weiterhin lesen und herunterladen. Wir teilen oder löschen sie nie an Ihrer Stelle.',
        'Wenn Sie in den Einstellungen eine schriftliche Einwilligung unterschreiben, können wir einige kurze Ausschnitte Ihrer Stimme aufbewahren. Ohne Ihre Unterschrift bewahren wir nichts auf.',
        'Wir erklären genauer, wie wir Sicherungskopien aufbewahren und welche Daten wir von Personen erhalten, die den Verein unterstützen.',
      ],
      readPrivacy: 'Datenschutzerklärung lesen',
      readTerms: 'Nutzungsbedingungen lesen',
      accept: 'Ich stimme zu',
      failed: 'Ihre Wahl konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.',
      refuse: 'Wenn Sie nicht zustimmen, können Sie Ihre Biografie weiterhin lesen und herunterladen oder Ihr Konto in den Einstellungen löschen.',
      settings: 'Einstellungen öffnen',
    },
    completion: {
      reminder: 'Sie haben bis zum {date} Zeit, Ihre Biografie abzuschliessen.',
      title: 'Sie haben bis zum {date} Zeit, Ihre Biografie abzuschliessen',
      body: 'Was möchten Sie damit tun? Wir hoffen, dass Sie sie veröffentlichen: Jedes Leben verdient es, in Erinnerung zu bleiben. Die Wahl liegt bei Ihnen.',
      pausedTitle: 'Ihre Biografie ist pausiert',
      pausedBody: 'Die 6 Monate sind vorbei. Nichts ging verloren und nichts wurde geteilt: Sie können sie weiterhin lesen und herunterladen. Um fortzufahren, wählen Sie, was damit geschehen soll. Wir hoffen, dass Sie sie veröffentlichen: Jedes Leben verdient es, in Erinnerung zu bleiben.',
      publish: 'Für alle veröffentlichen',
      link: 'Nur mit Personen teilen, die den Link haben',
      extend: '6 weitere Monate nehmen',
      help: 'Haben Krankheit oder Trauer Sie aufgehalten? Schreiben Sie an support@biographylibrary.org: Wir finden die Zeit, die Sie brauchen.',
      extended: 'Erledigt. Sie haben jetzt bis zum {date} Zeit.',
      failed: 'Ihre Wahl konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.',
      linkReady: 'Erledigt. Nur Personen, die diesen Link haben, können Ihre Biografie lesen:',
      copy: 'Link kopieren',
      copied: 'Link kopiert',
      pausedNotice: 'Diese Biografie ist pausiert, weil die 6 Monate vorbei sind. Wählen Sie auf der Startseite, wie es weitergeht.',
    },
    supportBanner: {
      label: 'Biography Library unterstützen',
      text: 'Danke, dass Sie Ihre Erinnerungen hier bewahren. Schreiben ist kostenlos und bleibt es: Wenn Sie können, helfen Sie uns, auch die Geschichten anderer zu retten.',
      button: 'Spenden oder Mitglied werden',
      close: 'Einladung schliessen',
    },
    voiceClips: {
      title: 'Ihre Stimme',
      intro: 'Wenn Sie möchten, bewahren wir einige kurze Ausschnitte Ihrer Stimme zusammen mit Ihrer Geschichte auf. Das ist freiwillig.',
      consentText: 'Ich erlaube Biography Library, bis zu 5 kurze Ausschnitte meiner Stimme aufzubewahren, insgesamt etwa 3 Minuten, aus den Aufnahmen, die ich ab jetzt in der App mache. Die Ausschnitte werden nur aufbewahrt: Sie werden weder veröffentlicht noch anderweitig verwendet. Ich kann sie anhören, löschen und diese Einwilligung jederzeit widerrufen.',
      sign: 'Unterschrift: Vor- und Nachname der sprechenden Person',
      grant: 'Unterschreiben und erlauben',
      granted: 'Einwilligung unterschrieben von {name} am {date}.',
      empty: 'Es gibt noch keine Ausschnitte. Sie werden aus Ihren nächsten Aufnahmen entnommen.',
      clip: 'Ausschnitt {n}',
      remove: 'Löschen',
      revoke: 'Einwilligung widerrufen und alle Ausschnitte löschen',
      revokeHint: 'Die Ausschnitte werden sofort gelöscht und können nicht wiederhergestellt werden.',
      failed: 'Etwas hat nicht funktioniert. Bitte versuchen Sie es erneut.',
    },
    whatsNew: {
      title: 'Neuigkeiten',
      older: 'Frühere Neuigkeiten ansehen',
      close: 'Verstanden',
    },
    appVersion: {
      title: 'App-Version',
      ready: 'Eine neue Version ist bereit.',
      update: 'Aktualisieren',
      later: 'Später',
      latest: 'Sie haben die neueste Version.',
      checking: 'Wird geprüft …',
      unknown: 'Prüfung derzeit nicht möglich: Vielleicht fehlt die Verbindung.',
    },
    supportPage: {
      title: 'Biography Library unterstützen',
      lead: 'Biography Library ist ein gemeinnütziger Schweizer Verein. Wir möchten die Erinnerungen möglichst vieler Menschen bewahren.',
      inPreparation: 'Diese Seite ist in Vorbereitung. Online-Spenden und Mitgliedschaften sind noch nicht möglich.',
      donateTitle: 'Spenden',
      donateBody: 'Spenden helfen, die Kosten der Plattform und der Aufbewahrung der Biografien zu decken.',
      memberTitle: 'Mitglied werden',
      memberBody: 'Mitglieder unterstützen den Verein und seine Aufgabe auf Dauer.',
      contact: 'Möchten Sie schon jetzt helfen? Schreiben Sie uns:',
    },
    supportUs: {
      meta: {
        title: 'Biography Library unterstützen',
        description: 'Werde Mitglied ab 49 Franken pro Jahr oder spende. Du hilfst uns, ein Archiv für Lebensgeschichten kostenlos zu halten.',
      },
      hero: {
        title: 'Hilf uns, eine weitere Geschichte zu bewahren',
        body: 'Das eigene Leben auf Biography Library zu erzählen, ist kostenlos und bleibt es auch. Es gibt keine Werbung, und wir verkaufen keine Daten. Deshalb brauchen wir Menschen, die überzeugt sind, dass jedes Leben es verdient, in Erinnerung zu bleiben.',
        cost: 'Heute, vor der öffentlichen Eröffnung, kostet der Betrieb der Plattform rund 100 Franken im Monat. Die Kosten werden mit den Geschichten wachsen, die sie bewahrt.',
      },
      member: {
        title: 'Werde Teil von Biography Library',
        intro: 'Der Beitrag gilt zwölf Monate und verlängert sich nicht automatisch. Wir schreiben dir, bevor er abläuft.',
        benefits: 'Du erhältst eine Mitgliedsurkunde, Neuigkeiten zum Projekt und den Jahresbericht. Du kannst an der Mitgliederversammlung teilnehmen und das Wort ergreifen, ohne Stimmrecht.',
      },
      standard: {
        title: 'Ordentlicher Beitrag',
        price: '49 Franken pro Jahr',
        body: 'Zu heutigen Kosten deckt er rund einen halben Monat Betrieb.',
        button: 'Mit TWINT Mitglied werden',
      },
      founding: {
        title: 'Von Anfang an',
        price: '100 Franken, bis 31. Dezember 2027',
        body: 'Für alle, die von Beginn an dabei sind. Zu heutigen Kosten deckt der Beitrag rund einen Monat Betrieb. Wenn du möchtest, kommt dein Name auf die öffentliche Liste der ersten Mitglieder. Ab dem zweiten Jahr beträgt der Beitrag 49 Franken.',
        button: 'Mit TWINT Mitglied werden',
      },
      company: {
        title: 'Unternehmen',
        price: '500 Franken pro Jahr',
        body: 'Der Name des Unternehmens erscheint bei unseren Unterstützern, nie auf den Biografien. Wer uns unterstützt, hat keinen Zugang zu Daten und keinen Einfluss auf Inhalte.',
        button: 'Schreib uns',
        subject: 'Unser Unternehmen möchte Biography Library unterstützen',
      },
      donation: {
        title: 'Oder spende',
        body: 'So viel du willst, wann du willst. Wir schlagen 20, 50 oder 100 Franken vor, aber jeder Betrag hilft. Mit einer Spende wirst du nicht Mitglied und gehst keine Verpflichtung ein.',
        button: 'Mit TWINT spenden',
      },
      bank: {
        title: 'Lieber per Überweisung?',
        body: 'Schreib in den Zahlungszweck «Beitrag» oder «Spende» und deinen Namen. Wenn du Mitglied wirst, schick uns bitte auch Name, Adresse und E-Mail, damit wir die Mitgliedschaft bestätigen können.',
        recipient: 'Empfänger',
        iban: 'IBAN',
        bic: 'BIC, für Überweisungen aus dem Ausland',
        copy: 'IBAN kopieren',
        copied: 'IBAN kopiert',
        email: 'Angaben zur Mitgliedschaft senden',
        subject: 'Mitgliedschaft bei Biography Library',
      },
      faq: {
        title: 'Häufige Fragen',
        items: [
          {
            q: 'Muss ich zahlen, um meine Geschichte zu schreiben?',
            a: 'Nein. Wer seine Geschichte erzählt, zahlt nichts, und niemand bittet dich beim Schreiben um Geld.',
          },
          {
            q: 'Wofür verwendet ihr das Geld?',
            a: 'Für die Plattform, die Sicherheit, die Bewahrung der Biografien und die Hilfe für alle, die sie erzählen. Wir werden jedes Jahr unsere Rechnung und einen Tätigkeitsbericht veröffentlichen.',
          },
          {
            q: 'Kann ich die Zahlung von den Steuern abziehen?',
            a: 'Noch nicht. Wir werden beim Kanton Tessin die Steuerbefreiung wegen Gemeinnützigkeit beantragen. Sobald sich das ändert, steht es hier.',
          },
          {
            q: 'Wann werde ich Mitglied?',
            a: 'Sobald der Vorstand die Mitgliedschaft bestätigt. Wir schreiben dir. Können wir sie nicht annehmen, erstatten wir dir den Beitrag.',
          },
        ],
      },
      other: {
        title: 'Du kannst auch ohne Geld helfen',
        body: 'Wir suchen Menschen, die andere beim Erzählen begleiten, Texte in ihrer Sprache gegenlesen oder uns mit Bibliotheken, Gemeinden und Altersheimen in Kontakt bringen.',
        button: 'Freiwillig mithelfen',
      },
    },
    creditsPage: {
      orgHeading: 'Verein',
      nameLabel: 'Name',
      legalName: 'Verein Biography Library',
      legalFormLabel: 'Rechtsform',
      legalForm:
        'Schweizerischer Verein ohne Gewinnzweck, gegründet nach den Artikeln 60 ff. des Schweizerischen Zivilgesetzbuchs.',
      seatLabel: 'Sitz',
      seat: 'Lugano, Tessin, Schweiz',
      emailLabel: 'E-Mail',
      websiteLabel: 'Website',
      codeLabel: 'Quellcode',
      licenseLabel: 'Softwarelizenz',
      lawLabel: 'Anwendbares Recht',
      law: 'Schweizerisches Recht (ZGB, OR, DSG, StGB).',
      courtsLabel: 'Gerichtsstand',
      courts: 'Gerichte von Lugano, Tessin, Schweiz.',
      presidentLabel: 'Präsident',
      president: 'Claudio Brignole',
      uidLabel: 'UID-Nummer',
      uid: 'CHE-416.014.530',
      registerLabel: 'Handelsregister',
      register: 'Kanton Tessin',
      zefixLabel: 'Zefix-Eintrag',
      umHeading: 'Jahr der Universellen Erinnerung',
    },
    umId: {
      label: 'Dauerhafte Kennung',
      yearWord: 'Jahr',
      exists: 'Diese Kennung existiert.',
      issuedOn: 'Ausgestellt am {date}.',
      contentUnavailable: 'Der Inhalt ist nicht verf\u00fcgbar.',
      notFound: 'Diese Kennung wurde nie ausgestellt.',
      invalid: 'Diese Zeichenkette ist keine g\u00fcltige UM-Kennung.',
      unsupportedScript:
        'Der PDF-Export ist f\u00fcr dieses Schriftsystem noch nicht verf\u00fcgbar. Bitte den Text-Export verwenden.',
      creditsTitle: 'Jahr der Universellen Erinnerung',
      creditsLead:
        'Biography Library zählt Archivjahre ab 2026 als Jahr 0 der Universellen Erinnerung (UM).',
      creditsBody:
        'Das UM-Jahr erscheint bei Veröffentlichungsdaten, im Impressum, im PDF-Kolophon und in der Fußzeile. Es wird nie für Lebensdaten von Personen verwendet.',
      metadataCc0:
        'Faktische Metadaten jedes Datensatzes (Name, Daten, Orte, Koordinaten, Kennungen und die Struktur des Formulars) werden unabhängig von der vom Autor gewählten Inhaltslizenz unter CC0 der Allgemeinheit gewidmet.',
    },
    permanence: {
      title: 'Wer diese Person war',
      titleSelf: 'Meine Angaben',
      why: 'Diese Angaben sind keine Bürokratie. Sie ermöglichen jemandem in tausend Jahren zu verstehen, wer diese Person war.',
      whySelf: 'Diese Angaben sind keine Bürokratie. Sie ermöglichen jemandem in tausend Jahren zu verstehen, wer du bist.',
      nameAsWritten: 'Name wie geschrieben',
      nameAsWrittenSelf: 'Mein Name, wie ich ihn schreibe',
      nameHint: 'Schreibe den Namen so, wie die Person ihn schrieb oder bekannt war. Ordne ihn nicht um.',
      nameHintSelf: 'Schreibe deinen Namen so, wie du ihn schreibst. Ordne ihn nicht um.',
      nameRequired: 'Ein Name ist erforderlich.',
      romanized: 'Romanisierter Name (optional)',
      romanizationSystem: 'Romanisierungssystem',
      romanizationSystemHint: 'z. B. Pinyin, Hepburn',
      birth: 'Geburt',
      death: 'Tod',
      datePrecision: 'Wie genau ist das Datum?',
      dateUnknown: 'Ich weiss es nicht',
      dateExactDay: 'Genauer Tag',
      dateMonthYear: 'Monat und Jahr (Tag unbekannt)',
      dateYearOnly: 'Nur das Jahr',
      dateApprox: 'Ungefähr in dem Jahr',
      dateDecade: 'In diesem Jahrzehnt',
      year: 'Jahr',
      month: 'Monat',
      day: 'Tag',
      dateAsGiven: 'Wie du es kennst (optional)',
      dateAsGivenHint: 'z. B. Frühling 1948, etwa 1893',
      place: 'Ort',
      birthPlace: 'Geburtsort',
      deathPlace: 'Sterbeort',
      placesTitle: 'Weitere Orte',
      placesHint: 'Der Geburtsort steht oben. Füge die anderen Orte hinzu, an denen diese Person gelebt hat.',
      placesHintSelf: 'Der Geburtsort steht oben. Füge die anderen Orte hinzu, an denen du gelebt hast.',
      addPlace: 'Ort hinzufügen',
      removePlace: 'Diesen Ort entfernen',
      placePlaceholder: 'Ort tippen',
      placeHint: 'Wähle einen Ort aus der Liste. Wir fragen nie nach Adresse oder Koordinaten.',
      clear: 'Löschen',
      howDoYouKnow: 'Woher weisst du das?',
      assertedSelf: 'Die Person selbst',
      assertedFamily: 'Ein Angehöriger',
      assertedDocument: 'Ein Dokument',
      assertedInstitution: 'Eine Institution',
      assertedUnknown: 'Ich bin unsicher',
      sourceNote: 'Kurze Notiz (optional)',
      sourceNoteHint: 'z. B. Geburtsurkunde im Besitz der Familie',
      confidence: 'Wie sicher bist du?',
      confidenceCertain: 'Sicher',
      confidenceProbable: 'Wahrscheinlich',
      confidenceUncertain: 'Unsicher',
      confidenceUnknown: 'Unbekannt',
      save: 'Diese Angaben speichern',
      saved: 'Angaben gespeichert',
      loading: 'Laden…',
      relationsTitle: 'Menschen in diesem Leben',
      relationsTitleSelf: 'Menschen, die mit mir verbunden sind',
      relationsHint:
        'Beschreibe die Beziehung mit deinen Worten. Der kurze Typ ist nur ein Hinweis für das Archiv.',
      addRelation: 'Person hinzufügen',
      removeRelation: 'Entfernen',
      relationKind: 'Typ (Hinweis)',
      relationLabel: 'Wie du diese Beziehung nennst',
      relationLabelHint: 'z. B. Onkel mütterlicherseits, ältere Schwester',
      relatedName: 'Ihr Name wie geschrieben',
      relatedUmId: 'Ihre UM-Kennung (optional)',
      relationParent: 'Elternteil',
      relationChild: 'Kind',
      relationSibling: 'Geschwister',
      relationSpouse: 'Ehepartner',
      relationOther: 'Andere',
    },
    rightsChoice: {
      title: 'Wer deine Geschichte verwenden darf',
      intro: 'Deine Geschichte bleibt deine. Immer. Hier wählst du nur eines: was andere damit machen dürfen.',
      scopeNote:
        'Das gilt nur, wenn deine Geschichte öffentlich ist. Wenn du sie privat gehalten hast, oder nur für die Familie, sieht sie sonst niemand.',
      optionByNcSaTitle: 'Wahl 1. Niemand verdient daran (empfohlen)',
      optionByNcSaBody:
        'Andere dürfen sie lesen. Sie dürfen sie kopieren und andere lesen lassen. Sie müssen immer sagen, dass sie deine ist. Niemand darf mit ihr Geld verdienen.',
      optionBySaTitle: 'Wahl 2. Offen für alle',
      optionBySaBody:
        'Andere dürfen sie lesen. Sie dürfen sie kopieren und andere lesen lassen. Sie müssen immer sagen, dass sie deine ist. Auch wer Geld verdient, darf sie verwenden. Zum Beispiel eine Zeitung oder ein Buch. So kann deine Geschichte auch zu Wikipedia und in die grossen Bibliotheken gelangen.',
      ifUnsure: 'Wenn du nicht weisst, was du wählen sollst, wähle die erste. Sie schützt dich mehr.',
      changeMind:
        'Kannst du es dir anders überlegen? Ja, aber nur in eine Richtung. Von der ersten kannst du jederzeit zur zweiten wechseln. Von der zweiten gibt es keinen Weg zurück, denn wer sie schon kopiert hat, darf sie behalten.',
      nameStays: 'In jedem Fall bleibt dein Name auf deiner Geschichte. Immer.',
      legalDetails: 'Möchtest du die rechtlichen Details?',
      confirm: 'Bestätigen und öffentlich machen',
      cancel: 'Abbrechen',
      currentLicense: 'Lizenz dieser öffentlichen Geschichte',
      upgradeButton: 'Für alle öffnen',
      upgradeTitle: 'Geschichte für alle öffnen?',
      upgradeBody:
        'Von der ersten kannst du jederzeit zur zweiten wechseln. Von der zweiten gibt es keinen Weg zurück, denn wer sie schon kopiert hat, darf sie behalten.',
      upgradeConfirm: 'Ja, für alle öffnen',
    },
    welcome: {
      title: 'Willkommen bei Biography Library',
      subtitle: 'Bitte w\u00e4hlen Sie Ihre bevorzugte Sprache',
      selectLanguage: 'Sprache W\u00e4hlen',
      continue: 'Weiter',
    },
    toast: {
      biographySaved: 'Biografie erfolgreich gespeichert',
      biographyCreated: 'Biografie erfolgreich erstellt',
      biographyDeleted: 'Biografie erfolgreich gel\u00f6scht',
      pdfExported: 'PDF erfolgreich exportiert',
      linkCopied: 'Link in die Zwischenablage kopiert',
      error: 'Ein Fehler ist aufgetreten',
      tooManyRequests: 'Zu viele Versuche. Bitte eine Minute warten und erneut versuchen.',
      requestFailed: 'Etwas ist schiefgelaufen. Bitte erneut versuchen.',
    },
    coach: {
      greeting: 'Willkommen zurück',
      goodMorning: 'Guten Morgen',
      goodAfternoon: 'Guten Tag',
      goodEvening: 'Guten Abend',
      wordsWritten: 'Wörter geschrieben',
      inSections: 'in {count} Abschnitten',
      progressComplete: 'fertig',
      lastActivity: 'Letzte Aktivität',
      daysAgo: 'vor {count} Tagen',
      today: 'heute',
      yesterday: 'gestern',
      readyWhenYouAre: 'Ich bin da, wenn Sie bereit sind fortzufahren',
      almostDone: 'Sie sind fast fertig mit {section}! Möchten Sie es beenden?',
      wantToFinish: 'Möchten Sie es beenden?',
      readyToStart: 'Bereit zu beginnen? Ich führe Sie durch Ihre erste Geschichte.',
      guideFirstStory: 'Ich führe Sie durch Ihre erste Geschichte.',
      conversationPending: 'Sie haben eine laufende Sitzung. Fortfahren?',
      continueConversation: 'Fortfahren',
      continueWriting: 'Dort weitermachen, wo Sie aufgehört haben',
      startNewSection: 'Neuen Abschnitt beginnen',
      quickSession: 'Schnelle Sitzung (5 Min.)',
      firstHundredWords: 'Erste 100 Wörter',
      firstSectionComplete: 'Erster Abschnitt abgeschlossen',
      biographyComplete: 'Biografie abgeschlossen',
      dailyPrompt: 'Tägliche Anregung',
      of: 'von',
      sections: 'Abschnitte',
      pendingReminders: 'Ausstehende Erinnerungen',
      viewAllReminders: 'Alle Erinnerungen Anzeigen',
    },
    accessibility: {
      uiFontSize: 'UI-Schriftgröße',
      editorFontSize: 'Editor-Schriftgröße',
      small: 'S',
      normal: 'M',
      large: 'L',
      extraLarge: 'XL',
    },
    biographyType: {
      title: 'Neue Biografie Erstellen',
      subtitle: 'Wählen Sie, welche Art von Biografie Sie erstellen möchten',
      autobiography: 'Meine Autobiografie',
      autobiographyDescription: 'Schreiben Sie Ihre eigene Lebensgeschichte. Teilen Sie Ihre Erinnerungen, Erfahrungen und Ihr Vermächtnis.',
      autobiographyButton: 'Meine Geschichte Beginnen',
      mostPopular: 'Am beliebtesten',
      deceased: 'Biografie einer Verstorbenen Person',
      deceasedDescription: 'Ehren Sie das Andenken einer geliebten Person, die verstorben ist.',
      deceasedButton: 'Gedenkstätte Erstellen',
      warningTitle: 'Wichtig: Sie KÖNNEN KEINE Biografien erstellen von:',
      warningLine1: 'Lebenden Personen (außer sich selbst)',
      warningLine2: 'Minderjährigen (unter 18 Jahren)',
      warningLine3: 'Personen, deren Tod Sie nicht nachweisen können',
      warningLine4: 'Verstöße führen zur Kontosperrung.',
    },
    declaration: {
      stepIndicator: 'Schritt 1 von 3: Erklärung und Einwilligung',
      title: 'Erstellen Sie Ihre Autobiografie',
      subtitle: 'Bevor Sie beginnen, bestätigen Sie bitte Folgendes:',
      checkbox1: 'Ich bestätige, dass ich meine eigene Autobiografie schreibe und dass die Informationen, die ich über meine Identität (Name, Nachname, Geburtsdatum) bereitstelle, wahrheitsgemäß sind.',
      checkbox1Helper: 'Sie sind rechtlich für die Richtigkeit dieser Informationen verantwortlich.',
      checkbox2: 'Ich bestätige, dass ich mindestens 18 Jahre alt bin.',
      checkbox3: 'Ich habe die {terms} und die {privacy} gelesen und akzeptiere sie.',
      checkbox3TermsLink: 'Nutzungsbedingungen',
      checkbox3PrivacyLink: 'Datenschutzerklärung',
      checkbox4: 'Ich verstehe, dass ich allein für die Inhalte verantwortlich bin, die ich veröffentliche, und die Rechte lebender Personen, die ich erwähne, respektieren muss.',
      checkbox4Helper: 'Sie dürfen ohne Zustimmung keine sensiblen Daten über lebende Personen angeben.',
      infoTitle: 'Wichtige Informationen',
      canWriteTitle: 'Was Sie schreiben können:',
      canWriteLine1: 'Ihre Lebenserfahrungen und Erinnerungen',
      canWriteLine2: 'Allgemeine Erwähnungen von Familienmitgliedern (nur Namen und Beziehungen)',
      canWriteLine3: 'Historische Ereignisse, die Sie miterlebt haben',
      cannotWriteTitle: 'Was Sie NICHT ohne Zustimmung schreiben können:',
      cannotWriteLine1: 'Sensible Gesundheitsdaten über lebende Personen',
      cannotWriteLine2: 'Sexuelle Orientierung anderer',
      cannotWriteLine3: 'Gerichts-/Strafverfahren mit Beteiligung anderer',
      cannotWriteLine4: 'Private Finanzinformationen anderer',
      acceptButton: 'Akzeptieren und Fortfahren',
    },
    deceasedDeclaration: {
      stepIndicator: 'Schritt 1 von 3: Erklärung und Einwilligung',
      title: 'Biografie einer Verstorbenen Person Erstellen',
      subtitle: 'Bevor Sie beginnen, bestätigen Sie bitte Folgendes:',
      reviewPeriodTitle: 'Ver\u00f6ffentlichung und Meldungen',
      reviewPeriodText:
        'Nach der Ver\u00f6ffentlichung ist die Gedenkbiografie je nach gew\u00e4hlter Sichtbarkeit sichtbar (privat, nur Link oder \u00f6ffentlich). Jede Leserin und jeder Leser kann eine Meldung einreichen; unser Moderationsteam pr\u00fcft Meldungen und kann bei Bedarf eingreifen.',
      checkbox1: 'Ich erkläre unter meiner zivil- und strafrechtlichen Verantwortung, dass die Person, über die ich schreibe, verstorben ist.',
      checkbox1Helper: 'Falsche Erklärungen können nach Schweizer Strafgesetzbuch Art. 179decies (Identitätsbetrug) strafrechtlich verfolgt werden.',
      checkbox2: 'Ich bestätige, dass die Informationen, die ich veröffentlichen werde, wahrheitsgemäß sind oder eindeutig als meine persönliche Interpretation gekennzeichnet sind.',
      checkbox2Helper: 'Falsche oder diffamierende Aussagen können zu rechtlichen Schritten durch die Familie des Verstorbenen führen.',
      checkbox3: 'Ich verstehe, dass ich die Rechte lebender Personen, die ich erwähne, respektieren muss und ohne deren Zustimmung keine sensiblen Daten über sie angeben kann.',
      checkbox3Helper: 'Dies umfasst Gesundheitsdaten, sexuelle Orientierung, Gerichtsverfahren und private Finanzinformationen.',
      checkbox4: 'Ich verstehe, dass Biography Library einen Todesnachweis (Sterbeurkunde oder gleichwertige Dokumentation) anfordern kann, wenn diese Biografie gemeldet wird.',
      checkbox4Helper: 'Das Nichtvorlegen eines Nachweises führt zur Entfernung der Biografie und möglicher Kontosperrung.',
      checkbox5: 'Ich habe die {terms} und die {privacy} gelesen und akzeptiere sie.',
      checkbox5TermsLink: 'Nutzungsbedingungen',
      checkbox5PrivacyLink: 'Datenschutzerklärung',
      perspectivesTitle: 'Multiple Perspektiven',
      perspectivesText: 'Andere Familienmitglieder oder Bekannte können zusätzliche Biografien derselben Person erstellen. Jede Biografie spiegelt die Perspektive des Autors wider und trägt zu einem vollständigeren Bild bei. Wenn Sie eine andere Biografie dieser Person finden, können Sie:',
      perspectivesBullet1: 'Ihre Biografie mit deren verknüpfen',
      perspectivesBullet2: 'Kommentare oder Erinnerungen hinzufügen',
      perspectivesBullet3: 'Den anderen Autor für eine Zusammenarbeit kontaktieren',
      legalWarningTitle: 'Rechtshinweis: Verleumdung',
      legalWarningText: 'Auch wenn der Verstorbene keine Datenschutzrechte hat, können falsche oder diffamierende Aussagen zu Folgendem führen:',
      legalWarningBullet1: 'Zivilklagen der Familie wegen Schädigung ihrer Ehre',
      legalWarningBullet2: 'Strafrechtliche Verfolgung nach Schweizer Recht (Art. 173-177 StGB)',
      legalWarningBullet3: 'Sofortige Entfernung der Biografie und Kontosperrung',
      acceptButton: 'Akzeptieren und Fortfahren',
    },
    importDialog: {
      title: 'Text in Abschnitt "{sectionName}" importieren',
      titleFreeflow: 'Text oder Audio importieren',
      titleWithSection: 'Text importieren in {sectionName}',
      titleNoSection: 'Text in Abschnitt importieren',
      description: 'Datei hochladen oder Text einfügen zum Importieren',
      dragFile: 'Datei hierher ziehen oder klicken zum Auswählen',
      dragFileHint: 'Unterstütztes Format: .txt (max 5MB)',
      formats: 'Formate: .txt, .docx, .rtf (max. 5 MB) und PDF mit auswählbarem Text (max. 30 MB)',
      selectFile: 'Datei Auswählen',
      or: 'oder',
      pasteLabel: 'Text direkt einfügen',
      pastePlaceholder: 'Fügen Sie hier den zu importierenden Text ein...',
      analyzeText: 'Text Analysieren',
      preview: 'Vorschau:',
      sectionsFound: 'Ich habe {count} Abschnitte in der Datei gefunden. Möchten Sie diese automatisch importieren?',
      autoImport: 'Ich habe {count} Abschnitte gefunden',
      singleSectionNotice: 'Dieser Text wird nur in {sectionName} importiert. Um mehrere Abschnitte zu importieren, verwenden Sie Markierungen in der Datei (## Abschnittstitel).',
      useMarkers: 'Um mehrere Abschnitte zu importieren, verwenden Sie Markierungen in der Datei (## Abschnittstitel).',
      replaceExisting: 'Vorhandenen Inhalt ersetzen',
      aiDetectPrompt: 'Lassen Sie die KI den Text analysieren und automatisch geeignete Abschnitte vorschlagen',
      detectSections: 'Abschnitte Erkennen',
      back: 'Zurück',
      import: 'Importieren',
      fileReadError: 'Fehler beim Lesen der Datei',
      pasteTextFirst: 'Fügen Sie zuerst Text ein, bevor Sie fortfahren',
      textAnalysisError: 'Fehler bei der Textanalyse',
      aiAuthRequired: 'Sie müssen authentifiziert sein, um KI zu verwenden',
      aiNoSections: 'Die KI konnte keine Abschnitte im Text erkennen',
      aiDetectionError: 'Fehler bei der automatischen Abschnittserkennung',
      multiImportUnavailable: 'Import mehrerer Abschnitte nicht verfügbar',
      loading: 'Laden...',
      fileTooLarge: 'Datei zu groß. Maximale Größe: 5 MB',
      pdfTooLarge: 'Das PDF ist zu groß. Maximale Größe: 30 MB',
      pdfPhoto: 'Dieses PDF ist ein Foto der Seiten: der Text lässt sich nicht auswählen. Es braucht die Word-Datei oder ein PDF, dessen Text sich kopieren lässt. Handschrift und Scans werden nicht gelesen.',
      pdfOneAtATime: 'Importieren Sie jeweils nur ein PDF.',
      keepCoverQuestion: 'Möchten Sie das Originalcover behalten?',
      keepCoverYes: 'Ja, behalten',
      keepCoverNo: 'Nein, nur den Text',
      pdfInsidePhoto: 'Die Innenseiten haben keinen auswählbaren Text. Wenn Sie das Cover behalten, kommt die Geschichte nicht auf die Seite.',
      docUnsupported: 'Nicht unterstütztes .doc-Format. In .docx oder .txt konvertieren',
      formatUnsupported: 'Nicht unterstütztes Format. Verwenden Sie .txt, .docx oder .rtf',
      tooManyFiles: 'Zu viele Dateien. Maximal 10 pro Import',
      filesQueued: '{count} Datei(en) bereit zum Import',
      tablesFlattenedNotice:
        'Le tabelle non sono supportate e sono state trasformate in testo.',
      imagesIgnoredNotice:
        'Le immagini nel testo sono state ignorate: le foto si caricano dal sistema delle foto.',
    },
    importMapping: {
      title: 'Kapitel den Abschnitten zuordnen',
      description: 'Prüfen Sie, wie importierte Kapitel in die Biografie-Abschnitte eingefügt werden.',
      suggestAi: 'Mit KI vorschlagen',
      aiError: 'KI-Vorschlag fehlgeschlagen. Wählen Sie manuell einen Abschnitt.',
      sourceAi: 'KI-Vorschlag',
      sourceTitle: 'Titelabgleich',
      sourceManual: 'Manuell',
      confidenceHigh: 'Hohe Sicherheit',
      confidenceMedium: 'Mittlere Sicherheit',
      confidenceLow: 'Geringe Sicherheit',
      skipBlock: 'Überspringen',
      confirmImport: 'Import bestätigen',
      reviewRequired: 'Einige Blöcke haben geringe Sicherheit. Bitte vor dem Import prüfen.',
      untitledBlock: 'Block ohne Titel',
    },
    notesAndTodos: {
      title: 'Notizen & Erinnerungen',
      recordAudio: 'Audio aufnehmen',
      importText: 'Text oder Audio importieren',
      exportText: 'PDF oder Text exportieren',
      notesTab: 'Notizen',
      todosTab: 'Zu Erledigen',
      addNotePlaceholder: 'Fügen Sie eine Notiz für diesen Abschnitt hinzu... (max 500 Zeichen)',
      addNote: 'Notiz Hinzufügen',
      noNotes: 'Keine Notizen für diesen Abschnitt',
      editNote: 'Bearbeiten',
      deleteNote: 'Löschen',
      cancel: 'Abbrechen',
      save: 'Speichern',
      createdAt: 'um',
      addTodoDescription: 'Erinnerungsbeschreibung...',
      priorityLow: 'Niedrige Priorität',
      priorityMedium: 'Mittlere Priorität',
      priorityHigh: 'Hohe Priorität',
      dueDate: 'Fälligkeitsdatum',
      clearDueDate: 'Fälligkeitsdatum entfernen',
      removeDueDate: 'Datum entfernen',
      addTodo: 'Hinzufügen',
      filterAll: 'Alle',
      filterPending: 'Zu erledigen',
      filterCompleted: 'Erledigt',
      noTodos: 'Keine Erinnerungen',
      noCompletedTodos: 'Keine erledigten Erinnerungen',
      loadingNotes: 'Notizen laden...',
      noNotesYet: 'Noch keine Notizen',
      noPendingItems: 'Keine ausstehenden Elemente',
      editTodo: 'Bearbeiten',
      deleteTodo: 'Löschen',
      confirmDelete: 'Löschen bestätigen',
      confirmDeleteNote: 'Diese Notiz löschen? Diese Aktion kann nicht rückgängig gemacht werden.',
      confirmDeleteTodo: 'Diese Erinnerung löschen? Diese Aktion kann nicht rückgängig gemacht werden.',
      sortBy: 'Sortieren nach',
      sortByDate: 'Hinzufügedatum',
      sortByPriority: 'Priorität',
      sortByDueDate: 'Fälligkeitsdatum',
      globalTitle: 'Notizen & Erinnerungen',
      notesAndTodosMenuItem: 'Notizen & Erinnerungen',
    },
    aiReview: {
      title: 'KI-Abschnittsüberprüfung',
      original: 'Original:',
      suggestion: 'Vorschlag:',
      selected: 'Ausgewählt',
      select: 'Auswählen',
      ignore: 'Ignorieren',
      narrativeLabel: 'Erzählend',
      narrativeDesc: 'Erzählstil mit lebhaften Beschreibungen',
      formalLabel: 'Formell',
      formalDesc: 'Professioneller und gepflegter Ton',
      intimateLabel: 'Intim',
      intimateDesc: 'Warm und persönlich, wie ein Brief',
      generating: 'Generierung...',
      generate: 'Generieren',
      applying: 'Anwenden...',
      wordCount: 'Wortanzahl',
      characterCount: 'Zeichenanzahl',
      sentences: 'Sätze',
      paragraphs: 'Absätze',
      close: 'Schließen',
    },
    deleteDialog: {
      deleteBiographyLink: 'Biografie löschen',
      deleteAccountLink: 'Mein Konto löschen',
      bioModal1Title: 'Biografie Löschen?',
      bioModal1Message: 'Sind Sie sicher, dass Sie diese Biografie löschen möchten? Diese Aktion kann nicht rückgängig gemacht werden.',
      bioModal2Title: 'Endgültige Bestätigung',
      bioModal2Message: 'Dies ist Ihre letzte Chance. Nach dem Löschen werden diese Biografie und ihr gesamter Inhalt dauerhaft von unseren Servern entfernt. Wir können sie nicht wiederherstellen.',
      checkboxIrreversible: 'Ich verstehe, dass diese Aktion unwiderruflich ist',
      bioConfirmWord: 'LÖSCHEN',
      bioInputPlaceholder: 'Geben Sie LÖSCHEN ein, um zu bestätigen',
      accountModal1Title: 'Ihr Konto Löschen?',
      accountModal1Message: 'Das Löschen Ihres Kontos entfernt dauerhaft alle Ihre Biografien, Daten und Ihr Profil. Diese Aktion kann nicht rückgängig gemacht werden.',
      bioCount: 'Sie haben {count} Biografie(n), die gelöscht werden',
      accountModal2Title: 'Permanente Kontolöschung',
      accountModal2Message: 'Dies ist unwiderruflich. Sobald Sie Ihr Konto löschen:\n• Werden alle Ihre Biografien dauerhaft gelöscht\n• Werden Ihr Profil und Ihre Daten entfernt\n• Können Sie keine Informationen wiederherstellen\n• Diese Aktion entspricht den Schweizer Datenschutzgesetzen (DSG/DSGVO Recht auf Löschung)',
      checkboxAllData: 'Ich verstehe, dass alle meine Daten dauerhaft gelöscht werden',
      accountConfirmWord: 'MEIN KONTO LÖSCHEN',
      accountInputPlaceholder: 'Geben Sie MEIN KONTO LÖSCHEN ein, um zu bestätigen',
      buttonCancel: 'Abbrechen',
      buttonContinue: 'Fortfahren',
      buttonDeleteBio: 'Dauerhaft Löschen',
      buttonDeleteAccount: 'Konto Dauerhaft Löschen',
      successToastBio: 'Ihre Biografie wurde gelöscht.',
      errorDeleteBio: 'Biografie konnte nicht gelöscht werden. Bitte versuchen Sie es erneut.',
      successMessageAccount: 'Ihr Konto wurde gelöscht',
    },
    aiUsage: {
      dailyLimit: '40 Aktionen/Tag',
      weeklyLimit: '150 Aktionen/Woche',
      dailyLimitReached: 'Tägliches KI-Limit erreicht',
      weeklyLimitReached: 'Wöchentliches KI-Limit erreicht',
      dailyLimitDetail: 'Sie haben alle 40 KI-Aktionen für heute aufgebraucht. Das Limit wird um Mitternacht UTC zurückgesetzt.',
      weeklyLimitDetail: 'Sie haben alle 150 KI-Aktionen für diese Woche aufgebraucht. Das Limit wird am Montag zurückgesetzt.',
      resetsAt: 'Zurücksetzen um',
      today: 'Heute',
      thisWeek: 'Diese Woche',
      usageIndicatorTitle: 'KI-Nutzung',
      unlimited: 'Unbegrenzt',
    },
    photos: {
      panelTitle: 'Fotos',
      counter: '{count}/{max} Fotos',
      uploadButton: 'Foto hochladen',
      captionPlaceholder: 'Bildunterschrift hinzufügen...',
      layoutLabel: 'Layout',
      layoutFullPage: 'Ganze Seite',
      layoutCover: 'Titelseite',
      layoutTwoVertical: 'Zwei Fotos — übereinander',
      layoutTwoHorizontal: 'Zwei Fotos — gestapelt (Paar)',
      layoutThreeMixed: 'Drei Fotos — breit oben, zwei unten',
      coverCompositeTitle: 'Titelbild (Titelseite)',
      customA5CoverLabel: 'Eigenes B5-Cover (176×250 mm)',
      customA5CoverHint:
        'Laden Sie ein fertig gestaltetes Bild im B5-Format hoch (176×250 mm, 300 dpi empfohlen). Bei anderen Proportionen erscheint das Bild vollständig auf beigem Grund.',
      galleryPhotosHeading: 'Fotogalerie',
      deleteButton: 'Foto löschen',
      deleteConfirmTitle: 'Foto löschen',
      deleteConfirmMessage: 'Möchten Sie dieses Foto wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.',
      uploadProgress: 'Wird hochgeladen...',
      fileTooLarge: 'Datei zu groß. Maximale Größe ist 20 MB.',
      invalidFileType: 'Ungültiger Dateityp. Bitte laden Sie ein JPG-, PNG- oder WEBP-Bild hoch.',
      uploadError: 'Foto konnte nicht hochgeladen werden. Bitte versuchen Sie es erneut.',
      heicUnsupported: 'Das HEIC-Format wird nicht unterstützt. Speichern Sie das Foto als JPEG und versuchen Sie es erneut.',
      fileCorrupt: 'Die Datei ist beschädigt oder kein lesbares Bild. Versuchen Sie es mit einem anderen Foto.',
      tooManyPixels: 'Das Bild ist zu groß (zu viele Pixel). Verringern Sie die Auflösung und versuchen Sie es erneut.',
      photosLocked: 'In ihrem aktuellen Zustand kann die Biografie nicht mehr bearbeitet werden: Es können keine Fotos hinzugefügt werden.',
      limitReached: 'Sie haben das Maximum von {max} Fotos pro Biografie erreicht.',
      deleteError: 'Foto konnte nicht gelöscht werden. Bitte versuchen Sie es erneut.',
      viewGrid: 'Miniaturansicht',
      viewDetail: 'Detailansicht',
      gridEditHint: 'Ziehen zum Sortieren. Foto anklicken für Bildunterschrift und Layout.',
      editionCaptionsTitle: 'Bildunterschriften',
      editionCaptionsProgress: '{n} von {m} Bildunterschriften des Originals übersetzt',
      editionCaptionsRule:
        'Ein Foto ohne übersetzte Bildunterschrift erscheint ohne Bildunterschrift: die des Originals wird nie an ihrer Stelle verwendet.',
      editionCaptionsOriginalPrefix: 'Original:',
      editionCaptionsOriginalEmpty: 'Das Original hat keine Bildunterschrift',
      editionCaptionsPlaceholder: 'Bildunterschrift auf {language}',
      editionCaptionsSaved: 'Gespeichert',
      editionCaptionsSaveFailed: 'Nicht gespeichert, erneut versuchen',
      editionCaptionsLocked: 'Die Übersetzung ist in diesem Zustand nicht mehr änderbar',
      editionCaptionsEmpty: 'Das Original hat noch keine Galeriefotos.',
      editionCaptionsLoading: 'Fotos werden geladen…',
      editionCaptionsLanguageFallback: 'dieser Sprache',
      editionCaptionsReadOnly: 'Bildunterschriften können im aktuellen Zustand dieser Übersetzung nicht bearbeitet werden.',
      editionCaptionsCoverTitle: 'Titelbild',
      editionCaptionsCoverNote:
        'Das ist das Titelbild des Originals: Es bleibt in der Übersetzung gleich und hat keine Bildunterschrift',
    },
    admin: {
      freezeBiography: 'Biografie einfrieren',
      freezeConfirmTitle: 'Diese Biografie einfrieren?',
      freezeConfirmMessage: 'Dadurch wird die Biografie für den Autor vollständig schreibgeschützt. Diese Aktion kann nicht über den Editor rückgängig gemacht werden.',
      freezing: 'Einfrieren...',
      frozenBannerTitle: 'Diese Biografie wurde eingefroren',
      frozenBannerMessage: 'Diese Biografie ist schreibgeschützt und kann nicht bearbeitet werden.',
      usersSupporterAdd: 'Als unterstützend markieren',
      usersSupporterRemove: 'Markierung entfernen',
      usersSupporter: 'Unterstützt den Verein',
      bioActionExtendDeadline: '6 weitere Monate gewähren',
      bioDueDate: 'Abzuschliessen bis',
      moderationTitle: 'Moderation',
      moderationSubtitle: 'Nutzer-Meldungen und gemeldete Inhalte — f\u00fcr KI-Autorenpr\u00fcfung siehe Pr\u00fcfung',
      emailReportOpen: 'Vorgang aus E-Mail öffnen',
      emailReportTitle: 'Meldung per E-Mail',
      emailReportBiographyId: 'Kennung der Biografie',
      emailReportName: 'Name der Person, die geschrieben hat',
      emailReportEmail: 'E-Mail der Person, die geschrieben hat',
      emailReportDescription: 'Was sie geschrieben hat',
      emailReportSubmit: 'Vorgang öffnen',
      emailReportSuccess: 'Vorgang geöffnet',
      emailReportError: 'Der Vorgang konnte nicht geöffnet werden',
      moderationUnassignedBadge: 'nicht zugewiesen',
      filterStatus: 'Status',
      filterType: 'Typ',
      filterSort: 'Sortieren',
      filterAll: 'Alle',
      statusUnassigned: 'Nicht zugewiesen',
      statusAssigned: 'Zugewiesen',
      statusInReview: 'In Prüfung',
      statusDecided: 'Entschieden',
      sortNewest: 'Neueste zuerst',
      sortOldest: 'Älteste zuerst',
      typeLevel1: 'Stufe 1 – Gesperrt',
      typeLevel2: 'Stufe 2 – Prüfung',
      typeLevel3: 'Stufe 3 – Warnung',
      typeUserReport: 'Nutzermeldung',
      typeLivingPerson: 'Lebende Person',
      typeRightToOblivion: 'Recht auf Vergessen',
      typeImpersonation: 'Identitätsmissbrauch',
      typeCopyright: 'Urheberrecht',
      typeOther: 'Sonstiges',
      typeIllegalContent: 'Illegaler Inhalt',
      typeSensitivePersonalData: 'Sensible personenbezogene Daten',
      typeDefamation: 'Verleumdung',
      colDate: 'Datum',
      colType: 'Typ',
      colBiography: 'Biografie',
      colStatus: 'Status',
      colAiSummary: 'KI-Zusammenfassung',
      colActions: 'Aktionen',
      actionOpen: 'Öffnen',
      noReports: 'Keine Meldungen gefunden.',
      loadingReports: 'Meldungen werden geladen…',
      errorLoading: 'Meldungen konnten nicht geladen werden.',
      unknownBiography: 'Biografie ohne Titel',
      unknownAuthor: 'Unbekannter Autor',
      aiNoSummary: 'Keine Zusammenfassung verfügbar',
      panelBiographyInfo: 'Biografie',
      panelReportInfo: 'Meldungsdetails',
      panelActions: 'Moderatoraktionen',
      panelInternalNotes: 'Interne Notizen',
      viewBiography: 'Biografie ansehen',
      biographyStatus: 'Status',
      aiViolationLevel: 'KI-Verstoßstufe',
      aiSummaryFull: 'KI-Analysezusammenfassung',
      flaggedPassages: 'Markierte Passagen',
      flaggedPassageReason: 'Grund',
      flaggedPassageLevel: 'Stufe',
      reporterEmail: 'Gemeldet von',
      reporterReason: 'Grundkategorie',
      reporterDetails: 'Details',
      userReportDetails: 'Meldungsdetails',
      noReportDescription: 'Keine weiteren Angaben.',
      reportedAt: 'Gemeldet am',
      noFlaggedPassages: 'Keine markierten Passagen.',
      reportLockedByOther: 'Diese Meldung wird von {name} bearbeitet.',
      reportLockedByOtherFallback: 'einem anderen Moderator',
      moderationConflictError: 'Ein anderer Moderator hat während Ihrer Prüfung eine Entscheidung abgegeben. Bitte laden Sie die Seite neu.',
      moderationActionError: 'Moderationsaktion konnte nicht abgeschlossen werden.',
      moderationReaderReportHint: 'Lesermeldungen depublizieren die Biografie nicht. Sie bleibt sichtbar, bis Sie sie einfrieren oder entfernen.',
      dismissReportKeepPublished: 'Meldung abweisen (veröffentlicht lassen)',
      confirmDismissReport: 'Diese Meldung abweisen?',
      confirmDismissReportDetail: 'Die Biografie bleibt veröffentlicht. Der Autor wird nicht benachrichtigt.',
      notifyReportDismissed: 'Eine Lesermeldung zu Ihrer Biografie wurde geprüft und abgewiesen.',
      freezeAndNotifyAuthor: 'Einfrieren und Autor benachrichtigen',
      confirmFreezeAndNotify: 'Einfrieren und Autor benachrichtigen?',
      confirmFreezeAndNotifyDetail: 'Die Biografie bleibt veröffentlicht, wird für den Autor aber schreibgeschützt. Ihre Nachricht wird gesendet.',
      confirmRequestRevision: 'Überarbeitung vom Autor verlangen',
      confirmRequestRevisionDetail: 'Die Biografie verlässt den öffentlichen Katalog. Die Autorin oder der Autor hat 30 Tage, um den Text erneut zu senden. In dieser Zeit wird sie nicht wieder sichtbar.',
      appealUphold: 'Einspruch annehmen',
      appealReject: 'Einspruch ablehnen',
      appealReason: 'Begründung des Einspruchs',
      reviewNotifyError: 'Entscheidung gespeichert, aber der Autor konnte nicht benachrichtigt werden.',
      notifyFrozenFromReport: 'Ihre Biografie wurde nach einer Lesermeldung eingefroren. Bitte prüfen Sie Ihre Benachrichtigungen.',
      moderationFreezeWhileReviewingDetail: 'Die Biografie wird für den Autor schreibgeschützt und die Meldung wird geschlossen.',
      takeOwnership: 'Übernehmen',
      takingOwnership: 'Wird übernommen…',
      approveAndPublish: 'Genehmigen und veröffentlichen',
      publishWithWarning: 'Mit Warnung veröffentlichen',
      returnToAuthor: 'An Autor zurückgeben',
      removeBiography: 'Biografie entfernen',
      messageToAuthor: 'Nachricht an den Autor',
      messageToAuthorPlaceholder: 'Erläutern Sie, was korrigiert werden muss…',
      confirmApprove: 'Genehmigen und veröffentlichen?',
      confirmApproveDetail: 'Die Biografie wird veröffentlicht und der Autor wird benachrichtigt.',
      confirmPublishWarning: 'Mit Warnung veröffentlichen?',
      confirmPublishWarningDetail: 'Die Biografie wird veröffentlicht, aber der Autor erhält eine Erinnerung zu den Inhaltsrichtlinien.',
      confirmReturn: 'An Autor zurückgeben?',
      confirmReturnDetail: 'Die Biografie wird als Entwurf zurückgesetzt und der Autor erhält Ihre Nachricht.',
      confirmRemove: 'Biografie entfernen?',
      confirmRemoveDetail: 'Die Biografie wird dauerhaft entfernt. Der Autor wird benachrichtigt. Diese Aktion kann nicht rückgängig gemacht werden.',
      confirmAction: 'Bestätigen',
      cancelAction: 'Abbrechen',
      internalNotesPlaceholder: 'Interne Notizen hinzufügen (für Benutzer nicht sichtbar)…',
      saveNotes: 'Notizen speichern',
      savingNotes: 'Wird gespeichert…',
      notesSaved: 'Notizen gespeichert',
      notifyPublished: 'Ihre Biografie wurde geprüft und veröffentlicht.',
      notifyPublishedWarning: 'Ihre Biografie wurde veröffentlicht. Bitte lesen Sie unsere Inhaltsrichtlinien.',
      notifyReturned: 'Ihre Biografie wurde zur Überarbeitung zurückgegeben.',
      notifyRemoved: 'Ihre Biografie wurde wegen Verstoßes gegen unsere Inhaltsrichtlinien entfernt.',
      assignedToYou: 'Ihnen zugewiesen',
      assignedToOther: 'Einem anderen Prüfer zugewiesen',
      usersTitle: 'Benutzerverwaltung',
      usersSubtitle: 'Benutzerrollen und Konten verwalten',
      usersNavLink: 'Benutzer',
      usersSearchPlaceholder: 'Nach Name oder E-Mail suchen…',
      usersColAvatar: 'Avatar',
      usersColName: 'Name',
      usersColEmail: 'E-Mail',
      usersColRole: 'Rolle',
      usersColJoined: 'Beigetreten',
      usersColBiographies: 'Biografien',
      usersColActions: 'Aktionen',
      usersSaveRole: 'Rolle speichern',
      usersRoleUser: 'Benutzer',
      usersRoleReviewer: 'Prüfer',
      usersRoleAdmin: 'Admin',
      usersRoleSuperAdmin: 'Super Admin',
      usersChangeRoleTitle: 'Rolle ändern',
      usersChangeRoleMessage: "Rolle von {name} von {old} zu {new} ändern?",
      usersChangeRoleFrom: 'von',
      usersChangeRoleTo: 'zu',
      usersRoleUpdated: 'Rolle erfolgreich aktualisiert',
      usersCannotChangeSelf: 'Sie können Ihre eigene Rolle nicht ändern.',
      usersCannotChangeSelfTooltip: 'Sie können Ihre eigene Rolle nicht ändern',
      usersPrev: 'Zurück',
      usersNext: 'Weiter',
      usersPageOf: 'von',
      usersAccessDenied: 'Zugriff verweigert',
      usersAccessDeniedMessage: 'Diese Seite ist nur für Super-Administratoren zugänglich.',
      usersPageRestrictedToAdmins: 'Diese Seite ist nur für Administratoren zugänglich.',
      usersRedirectingIn: 'Weiterleitung in',
      usersLoadError: 'Benutzer konnten nicht geladen werden.',
      usersColStatus: 'Konto',
      usersStatusActive: 'Aktiv',
      usersStatusSuspended: 'Gesperrt',
      usersStatusWaitlist: 'Warteliste',
      usersFilterAll: 'Alle Konten',
      usersGrantAccess: 'Zugang geben',
      usersSelectVisible: 'Sichtbare auswählen',
      usersSelectOldest: 'Älteste auswählen',
      usersOldestCount: 'Wie viele der frühesten Anmeldungen?',
      usersGrantConfirmTitle: 'Diesen Konten Zugang geben?',
      usersGrantConfirmDetail:
        '{count} Personen können sich anmelden und schreiben. Jede erhält eine E-Mail. Bereits aktive Konten werden übersprungen.',
      usersToastGranted: 'Zugang gewährt: {granted}. Übersprungen (bereits aktiv): {skippedActive}.',
      usersGrantNoneSelected: 'Wählen Sie mindestens ein Wartelisten-Konto.',
      usersSuspend: 'Sperren',
      usersReinstate: 'Wiederherstellen',
      usersDeleteUser: 'Benutzer löschen',
      usersConfirmSuspendTitle: 'Dieses Konto sperren?',
      usersConfirmSuspendDetail:
        'Der Benutzer wird abgemeldet, kann sich nicht anmelden und die öffentliche Biografie wird ausgeblendet. Eine E-Mail wird gesendet.',
      usersConfirmReinstateTitle: 'Dieses Konto wiederherstellen?',
      usersConfirmReinstateDetail: 'Der Benutzer kann sich wieder anmelden. Eine E-Mail wird gesendet.',
      usersConfirmDeleteTitle: 'Diesen Benutzer dauerhaft löschen?',
      usersConfirmDeleteDetail:
        'Konto und zugehörige Daten werden entfernt. Nicht rückgängig zu machen. Eine E-Mail wird gesendet.',
      usersToastSuspended: 'Konto gesperrt.',
      usersToastReinstated: 'Konto wiederhergestellt.',
      usersToastDeleted: 'Benutzer gelöscht.',
      usersActionFailed: 'Aktion fehlgeschlagen. Bitte erneut versuchen.',
      usersReviewerLanguages: 'Prüfsprachen',
      usersReviewerLanguagesSaved: 'Prüfersprachen aktualisiert.',
      usersReviewerLanguagesError: 'Prüfersprachen konnten nicht aktualisiert werden.',
      overviewTitle: 'Admin-Übersicht',
      overviewSubtitle: 'Plattformzustand und wichtige Statistiken auf einen Blick',
      navOverview: 'Übersicht',
      navModeration: 'Moderation',
      navBiographies: 'Biografien',
      navPublicCatalog: 'Öffentlicher Katalog',
      navReview: 'Überprüfungswarteschlange',
      navUsers: 'Benutzer',
      navAiStats: 'KI-Statistiken',
      reviewPageTitle: 'Biografien-Überprüfungswarteschlange',
      reviewPageSubtitle:
        'Warteschlange Autorenrevision nach KI-Screening — ohne Leser-Meldungen (siehe Moderation).',
      reviewColSubject: 'Person',
      reviewColTitle: 'Titel',
      reviewColAuthor: 'Autor',
      reviewColLanguage: 'Sprache',
      reviewColType: 'Typ',
      reviewColSubmitted: 'Eingereicht am',
      reviewColRead: 'Lesen',
      reviewColActions: 'Aktionen',
      reviewApprove: 'Genehmigen',
      reviewReject: 'Ablehnen',
      reviewConfirmReject: 'Ablehnung bestätigen',
      reviewCancelReject: 'Abbrechen',
      reviewReasonLabel: 'Ablehnungsgrund',
      reviewReasonPlaceholder: 'Erklären Sie, warum die Biografie zur Überarbeitung zurückgesendet wird…',
      reviewReasonRequired: 'Bitte geben Sie einen Grund an (mindestens 10 Zeichen).',
      reviewEmpty: 'Keine Biografien zur Überprüfung',
      reviewEmptySubtitle: 'Alles erledigt! Es befinden sich derzeit keine Biografien in der Überprüfungswarteschlange.',
      reviewLoadError: 'Überprüfungswarteschlange konnte nicht geladen werden.',
      reviewApproveError: 'Biografie konnte nicht genehmigt werden.',
      reviewRejectError: 'Biografie konnte nicht abgelehnt werden.',
      reviewFlaggedPassages: 'markierte Passagen',
      reviewApprovePassage: 'Passage genehmigen',
      reviewRejectPassage: 'Passage ablehnen',
      reviewAllPassagesReviewed: 'Alle Passagen überprüft — bereit zur Entscheidung',
      reviewAiReason: 'KI-Begründung',
      aiStatsPageTitle: 'KI-Nutzungsstatistiken',
      aiStatsPageSubtitle: 'KI-Funktionsnutzung aller Benutzer überwachen',
      aiStatsDataNote: 'Hinweis: Nutzungsdaten werden 30 Tage lang aufbewahrt.',
      aiStatsFilterToday: 'Heute',
      aiStatsFilterLast7: 'Letzte 7 Tage',
      aiStatsFilterLast30: 'Letzte 30 Tage',
      aiStatsFilterAllTime: 'Gesamte Zeit',
      aiStatsTotalRequests: 'Gesamt KI-Anfragen',
      aiStatsUniqueUsers: 'Eindeutige Benutzer',
      aiStatsMostUsedAction: 'Meistgenutzte Aktion',
      aiStatsAvgPerUser: 'Ø Anfragen / Benutzer',
      aiStatsSection1: 'Zusammenfassung',
      aiStatsSection2: 'Nutzung nach Aktionstyp',
      aiStatsSection3: 'Top-Nutzer nach KI-Nutzung',
      aiStatsSection4: 'Tägliche Nutzung (letzte 14 Tage)',
      aiStatsColAction: 'Aktion',
      aiStatsColCount: 'Anfragen',
      aiStatsColName: 'Name',
      aiStatsColEmail: 'E-Mail',
      aiStatsColTotalRequests: 'Gesamtanfragen',
      aiStatsColLastUsed: 'Zuletzt verwendet',
      aiStatsColDate: 'Datum',
      aiStatsColUniqueUsers: 'Eindeutige Benutzer',
      aiStatsNoData: 'Keine Daten für diesen Zeitraum.',
      aiStatsLoadError: 'KI-Statistiken konnten nicht geladen werden.',
      aiStatsNever: 'Nie',
      statTotalUsers: 'Gesamtbenutzer',
      statNewThisWeek: 'Neu diese Woche',
      statActiveThisMonth: 'Aktiv diesen Monat',
      statTotalBiographies: 'Biografien Gesamt',
      statPublished: 'Veröffentlicht',
      statUnderReview: 'In Prüfung',
      statRemoved: 'Entfernt',
      statOpenReports: 'Offene Meldungen',
      statInReview: 'In Prüfung',
      statResolvedThisWeek: 'Diese Woche gelöst',
      sectionUsers: 'Benutzer',
      sectionBiographies: 'Biografien',
      sectionModeration: 'Moderation',
      sectionQuickActions: 'Schnellaktionen',
      quickActionModeration: 'Zur Moderation',
      quickActionUsers: 'Benutzer verwalten',
      quickActionBiographies: 'Biografien ansehen',
      quickActionPublicCatalog: 'Öffentlichen Katalog öffnen',
      quickActionReview: 'Prüfwarteschlange',
      guardAccessDenied: 'Zugriff verweigert',
      guardAccessDeniedMessage: 'Sie haben keine Berechtigung für diesen Bereich.',
      guardRedirectingIn: 'Weiterleitung in {seconds}s…',
      overviewPeriodLast7Days: 'Letzte 7 Tage',
      overviewPeriodLast30Days: 'Letzte 30 Tage',
      overviewParseErrorBanner: '{count} {count, plural, one {Biografie} other {Biografien}} in den letzten 7 Tagen wurden wegen eines Parse-Fehlers ohne KI-Prüfung veröffentlicht. Manuelle Prüfung kann erforderlich sein.',
      overviewKbDriftBanner:
        'Echo hat Knowledge-Base-Version {indexed}, das bereitgestellte Handbuch ist {build}. Seed erneut ausführen, damit die Antworten passen.',
      overviewKbSeedAction: 'Echo-Knowledge neu laden',
      maintenanceSection: 'Wartung',
      maintenanceTitle: 'Wartungsmodus der Website',
      maintenanceDescription:
        'Wenn aktiv, sehen Besucher eine Wartungsseite. Administratoren können die gesamte Website weiter nutzen.',
      maintenanceEnabledLabel: 'Wartung an',
      maintenanceDisabledLabel: 'Wartung aus',
      maintenanceConfirmTitle: 'Wartungsmodus einschalten?',
      maintenanceConfirmDetail: 'Die Website ist nur für Administratoren sichtbar.',
      maintenanceLastChanged: 'Zuletzt geändert von {who} am {when}',
      maintenanceNever: 'nie',
      maintenanceUnknownActor: 'unbekannt',
      maintenanceLoadError: 'Wartungsstatus konnte nicht geladen werden.',
      maintenanceSaveError: 'Wartungsstatus konnte nicht aktualisiert werden.',
      overviewViewAffected: 'Betroffene Biografien anzeigen',
      reviewConflictTitle: 'Ein anderer Prüfer arbeitet an dieser Biografie',
      reviewConflictDescription: 'Ein anderer Prüfer hat diese Biografie geöffnet. Wenn Sie fortfahren, wird dessen Sperre aufgehoben und Ihre Entscheidung übermittelt.',
      reviewConflictCancel: 'Abbrechen',
      reviewConflictProceed: 'Trotzdem fortfahren',
      reviewInReviewLabel: 'In Prüfung',
      reviewUndo: 'Rückgängig',
      reviewPassagesRemaining: '{count} verbleibend',
      reviewCauseFlagged: 'Die automatische Prüfung hat Alarm geschlagen: Lesen Sie den ganzen Text.',
      reviewCauseFailed: 'Die automatische Prüfung ist fehlgeschlagen: Wiederholen Sie sie oder lesen Sie den ganzen Text.',
      reviewCauseTextChanged: 'Der Text hat sich während der Prüfung geändert: Wiederholen Sie sie.',
      reviewCauseIncomplete: 'Die Prüfung hat nicht den ganzen Text erfasst: Wiederholen Sie sie oder lesen Sie alles.',
      reviewChecking: 'Automatische Prüfung läuft',
      reviewNoReader: 'Niemand für diese Sprache',
      reviewAssignedTo: 'Zugewiesen an {name}',
      reviewUnassigned: 'Nicht zugewiesen',
      reviewRetry: 'Prüfung wiederholen',
      reviewRetryStarted: 'Prüfung gestartet. Besteht der Text sie, wird die Biografie automatisch veröffentlicht.',
      reviewRetryError: 'Die Prüfung konnte nicht gestartet werden. Versuchen Sie es in einer Minute erneut.',
      reviewRetryNoCover: 'Das Titelbild fehlt: Die Prüfung kann nicht starten.',
      reviewNeedsNewCheck: 'Nicht veröffentlicht: Der aktuelle Text wurde nicht geprüft. Wiederholen Sie zuerst die Prüfung.',
      reviewSeverity1: 'Gering',
      reviewSeverity2: 'Mittel',
      reviewSeverity3: 'Schwer',
      reviewPassageApproved: 'Passage genehmigt',
      reviewPassageRejected: 'Passage abgelehnt',
      reviewPassageNoText: 'Die Prüfung hat den Satz nicht genannt: Lesen Sie den ganzen Text.',
      reviewPassageNotFound: '(im Text nicht gefunden: bitte von Hand suchen)',
      reviewOpenText: 'Text mit markierten Stellen lesen',
      reviewTextNote: 'Das ist der gesamte Text, der veröffentlicht wird.',
      reviewPhotosTitle: 'Fotos',
      reviewPhotosNote: 'Fotos werden vor der Veröffentlichung automatisch geprüft, aber die Prüfung kann sich irren: Sehen Sie sie vor der Freigabe an.',
      reviewPhotosError: 'Einige Fotos konnten nicht geladen werden. Laden Sie die Seite vor der Freigabe neu.',
      reviewLanguageTitle: 'Keine Ihrer Sprachen',
      reviewLanguageText: 'Dieser Text ist in „{language}“, das nicht zu Ihren Prüfsprachen gehört. Geben Sie ihn nur frei, wenn Sie ihn wirklich verstanden haben.',
      reviewLanguageProceed: 'Trotzdem genehmigen',
      reviewExpand: 'Markierte Stellen anzeigen',
      reviewCollapse: 'Markierte Stellen ausblenden',
      reviewCausePhotos: 'Einige Fotos wurden nicht geprüft: Wiederholen Sie die Prüfung oder sehen Sie sich alle an.',
      reviewCauseAuthor: 'Leichte Zweifel: Es wurde um die Entscheidung einer Person gebeten.',
      reviewCauseAfterRequest: 'Nach einer Änderungsanfrage korrigiert: Prüfen Sie, ob die Korrektur ausreicht.',
      reviewPhotoFlagged: 'Der Zweifel betrifft dieses Foto: Öffnen Sie Text und Fotos, um es zu sehen.',
      reviewTranslate: 'Notübersetzung',
      reviewTranslateIntro: 'Nur verwenden, wenn niemand verfügbar ist, der diese Sprache liest. Eine Übersetzung kann eine Beleidigung abschwächen oder übersehen: Fragen Sie im Zweifel jemanden, der die Sprache kennt.',
      reviewTranslateReaders: 'Diese Personen lesen die Sprache: {names}. Normalerweise wird ihnen der Fall übergeben. Fahren Sie nur fort, wenn sie nicht verfügbar sind.',
      reviewTranslateConfirm: 'Nicht verfügbar: übersetzen',
      reviewTranslateProgress: 'Übersetzung läuft: Teil {done} von {total}',
      reviewTranslateDone: 'Automatische Übersetzung. Ihre Verwendung ist im Fall vermerkt.',
      reviewTranslateMissing: '(nicht übersetzt: Original lesen)',
      reviewTranslateError: 'Die Übersetzung wurde unterbrochen. Versuchen Sie es erneut.',
      reviewTranslateNoCase: 'Zu dieser Biografie gibt es keinen offenen Fall: Wiederholen Sie zuerst die Prüfung in der Warteschlange.',
      reviewTranslateRetry: 'Übersetzung fortsetzen',
      reviewTranslateLabel: 'Übersetzung',
      reviewBlocks: {
        freeflow: 'Text',
        final_version: 'Endfassung',
        title_and_names: 'Titel und Namen',
        photo_captions: 'Bildunterschriften',
        life_events: 'Lebensereignisse',
        relations: 'Beziehungen',
        dedication: 'Widmung',
        epigraph: 'Epigraph',
        preface: 'Vorwort',
        epilogue: 'Epilog',
        acknowledgements: 'Danksagung',
        specific_credits: 'Mitwirkende',
      },
      reportLockWarning: 'Dieser Bericht ist einem anderen Moderator zugewiesen.',
      usersNoUsersFound: 'Keine Benutzer gefunden',
      bioPageTitle: 'Alle Biografien',
      bioPageSubtitle: 'Alle Biografien im System durchsuchen, filtern und verwalten',
      bioSearchPlaceholder: 'Nach Titel oder Autor suchen…',
      bioFilterStatus: 'Status',
      bioFilterType: 'Typ',
      bioFilterSort: 'Sortieren',
      bioFilterAll: 'Alle',
      bioStatusDraft: 'Entwurf',
      bioStatusPublished: 'Veröffentlicht',
      bioStatusUnderReview: 'In Prüfung',
      bioStatusPdfDraft: 'PDF-Entwurf',
      bioStatusLockedPendingScreening: 'Screening ausstehend',
      bioStatusRemoved: 'Entfernt',
      bioStatusSuspendedPendingVerification: 'Ausgesetzt zur Prüfung',
      bioStatusRevisionRequested: 'Überarbeitung angefordert',
      bioStatusRevisionPendingReview: 'Überarbeitung in Prüfung',
      bioStatusRevisionOverdue: 'Überarbeitung überfällig',
      bioTypeAll: 'Alle Typen',
      bioTypeAutobiography: 'Autobiografie',
      bioTypeDeceased: 'Verstorben',
      bioSortNewest: 'Neueste zuerst',
      bioSortOldest: 'Älteste zuerst',
      bioSortRecentlyPublished: 'Zuletzt veröffentlicht',
      bioSortMostViews: 'Meiste Aufrufe',
      bioCountOne: '{count} Biografie',
      bioCountOther: '{count} Biografien',
      usersCountOne: '{count} Benutzer',
      usersCountOther: '{count} Benutzer',
      bioColTitle: 'Titel',
      bioColAuthor: 'Autor',
      bioColType: 'Typ',
      bioColStatus: 'Status',
      bioColViews: 'Aufrufe',
      bioColCreated: 'Erstellt',
      bioColPublished: 'Veröffentlicht',
      bioColActions: 'Aktionen',
      bioActionView: 'Ansehen',
      bioNoResults: 'Keine Biografien gefunden.',
      bioLoadError: 'Biografien konnten nicht geladen werden.',
      bioPrev: 'Zurück',
      bioNext: 'Weiter',
      bioPageOf: 'von',
      bioPanelTitle: 'Biografiedetails',
      bioPanelSection1: 'Biografieinfo',
      bioPanelSection2: 'Inhaltsvorschau',
      bioPanelSection3: 'Admin-Aktionen',
      bioPanelAuthor: 'Autor',
      bioPanelEmail: 'E-Mail',
      bioPanelType: 'Typ',
      bioPanelStatus: 'Status',
      bioPanelPrivacy: 'Datenschutz',
      bioPanelCreated: 'Erstellt',
      bioPanelUpdated: 'Aktualisiert',
      bioPanelShareToken: 'Freigabe-Token',
      bioPanelNoContent: 'Keine Inhaltsabschnitte gefunden.',
      bioPanelOpenFull: 'Vollständige Biografie öffnen',
      bioPrivatePrivacy: 'Privat',
      bioFamilyPrivacy: 'Familie',
      bioPublicPrivacy: 'Öffentlich',
      bioActionForcePublish: 'Erzwungen veröffentlichen',
      bioActionSetDraft: 'Als Entwurf setzen',
      bioActionRemove: 'Biografie entfernen',
      bioActionRestore: 'Biografie wiederherstellen',
      bioActionForcePublishConfirm: 'Diese Biografie erzwungen veröffentlichen?',
      bioActionForcePublishDetail: 'Die Biografie wird sofort veröffentlicht und der Autor wird benachrichtigt.',
      bioActionSetDraftConfirm: 'Als Entwurf zurücksetzen?',
      bioActionSetDraftDetail: 'Die Biografie wird als Entwurf zurückgesetzt und der Autor wird benachrichtigt.',
      bioActionRemoveConfirm: 'Diese Biografie entfernen?',
      bioActionRemoveDetail: 'Die Biografie wird für alle Nicht-Staff-Benutzer ausgeblendet. Der Autor wird benachrichtigt. Diese Aktion ist reversibel.',
      bioActionRestoreConfirm: 'Diese Biografie wiederherstellen?',
      bioActionRestoreDetail: 'Die Biografie wird als Entwurf wiederhergestellt und der Autor kann sie überprüfen.',
      bioActionConfirm: 'Bestätigen',
      bioActionCancel: 'Abbrechen',
      bioNotifyForcePublished: 'Ihre Biografie wurde von einem Administrator veröffentlicht.',
      bioNotifySetDraft: 'Ihre Biografie wurde von einem Administrator als Entwurf zurückgesetzt.',
      bioNotifyRemoved: 'Ihre Biografie wurde von einem Administrator entfernt.',
      bioNotifyRestored: 'Ihre Biografie wurde wiederhergestellt. Sie können sie überprüfen und erneut veröffentlichen.',
      bioActionSuccess: 'Aktion erfolgreich abgeschlossen.',
      bioActionError: 'Aktion konnte nicht abgeschlossen werden.',
      bioActionFreeze: 'Biografie einfrieren',
      bioActionUnfreeze: 'Biografie auftauen',
      bioActionFreezeConfirm: 'Diese Biografie einfrieren?',
      bioActionFreezeDetail: 'Die Biografie wird für den Autor schreibgeschützt. Der Autor wird benachrichtigt. Diese Aktion kann rückgängig gemacht werden.',
      bioActionUnfreezeConfirm: 'Diese Biografie auftauen?',
      bioActionUnfreezeDetail: 'Der Autor erhält wieder vollen Bearbeitungszugang. Der Autor wird benachrichtigt.',
      bioNotifyFrozen: 'Ihre Biografie wurde von einem Administrator eingefroren und ist jetzt schreibgeschützt.',
      bioNotifyUnfrozen: 'Ihre Biografie wurde von einem Administrator aufgetaut. Sie können sie wieder bearbeiten.',
      bioStatusFrozen: 'Eingefroren',
    },
    publicBiographies: {
      pageTitle: 'Veröffentlichte Biografien',
      pageSubtitle: 'Entdecken Sie Lebensgeschichten, die mit der Welt geteilt werden.',
      searchPlaceholder: 'Nach Titel oder Autor suchen…',
      filterLanguage: 'Sprache',
      filterType: 'Typ',
      filterAll: 'Alle',
      typeAutobiography: 'Autobiografie',
      typeMemorial: 'Gedenkschrift',
      provisionalMark: 'In den ersten 30 Tagen',
      pioneer: 'Pionier',
      featured: 'Ausgewählt',
      langAll: 'Alle Sprachen',
      chaptersCount: 'Kapitel',
      publishedOn: 'Veröffentlicht',
      readBiography: 'Biografie lesen',
      noResults: 'Keine Biografien gefunden',
      noResultsSubtitle: 'Versuchen Sie, Ihre Suche oder Filter anzupassen.',
      loading: 'Biografien werden geladen…',
      errorLoading: 'Biografien konnten nicht geladen werden.',
      untitled: 'Biografie ohne Titel',
      unknownAuthor: 'Unbekannter Autor',
      featuredTitle: 'Ausgewählte Geschichten',
      mostReadTitle: 'Meistgelesen',
      discoverTitle: 'Entdecken',
      signIn: 'Anmelden',
      startBiography: 'Biografie starten',
      viewsCount: 'Aufrufe',
      langOriginal: 'Originalsprache',
      availableIn: 'Verfügbar in',
      moreLanguagesAria: '{count} weitere Sprachen',
    },
    pwa: {
      installBannerText: 'Biography Library zum Startbildschirm hinzufügen',
      installButton: 'Installieren',
      dismissButton: 'Schließen',
      iosInstallText: "Zum Installieren: Teilen-Taste (\u{1F4E4}) antippen, dann 'Zum Home-Bildschirm'",
    },
    meta: {
      tagline: 'Denn jedes Leben verdient es, in Erinnerung zu bleiben',
    },
    notifications: {
      title: 'Benachrichtigungen',
      empty: 'Sie haben zurzeit keine Benachrichtigungen. Schauen Sie später wieder vorbei.',
      markAllRead: 'Alle als gelesen markieren',
      markAsRead: 'Als gelesen markieren',
      unreadCount: '{count} ungelesen',
      open: 'Öffnen',
      justNow: 'Gerade eben',
      biographyAutoPublished: 'Ihre Biografie wurde automatisch geprüft und veröffentlicht.',
      reviewAssigned: 'Eine Biografie wurde Ihnen zur Überprüfung zugewiesen.',
    },
    errors: {
      title: 'Etwas ist schiefgelaufen',
      description: 'Ein unerwarteter Fehler ist aufgetreten. Ihre Arbeit wurde automatisch gespeichert.',
      tryAgain: 'Erneut versuchen',
      goToDashboard: 'Zu Home',
    },
    settings: {
      biographyType: {
        label: 'Biografietyp',
        autobiography: 'Autobiografie',
        memorial: 'Gedenkbuch',
      },
      coverMode: {
        label: 'Deckblatt-Stil',
        graphic: 'Grafisch (Markenfarbe)',
        photo: 'Foto (aus der Galerie)',
        noPhotoWarning: 'Kein Titelbild ausgewählt. Gehen Sie zur Fotogalerie und setzen Sie das Layout eines Fotos auf "Cover".',
      },
      slug: {
        label: 'URL-Kennung',
        helper: 'Wird in der öffentlichen URL verwendet. Nur Kleinbuchstaben, Zahlen und Bindestriche.',
        duplicateError: 'Dieser Slug ist bereits vergeben. Bitte wählen Sie einen anderen.',
      },
      coverPreview: 'Vorschau Titelbild',
      noCoverPhoto: 'Kein Titelfoto',
      goToPhotos: 'In Fotos hinzufügen',
    },
    onboardingWizard: {
      stepProgress: 'Schritt {current} von {total}',
      typeSubtitle: 'Geben Sie an, für wen diese Biografie ist. Im nächsten Schritt bestätigen Sie Ihre rechtlichen Angaben.',
      accountModelInfo:
        'Jedes Konto verwaltet nur eine Biografie (Autobiografie oder Gedenkbuch — wählen Sie sorgfältig). Für ein weiteres Projekt später erstellen Sie ein separates Konto mit anderer E-Mail. Andere Angehörige können ihre eigene Perspektive auf dieselbe Person mit eigenen Konten schreiben. Sobald das Original veröffentlicht ist, können Sie Übersetzungen als Ausgaben hinzufügen: Ein weiteres Konto ist dafür nicht nötig.',
      legalSubtitle: 'Bitte lesen und bestätigen Sie jede Erklärung, um fortzufahren.',
      pathTitle: 'Wie möchten Sie arbeiten?',
      pathSubtitle: 'Wählen Sie Ihren Startweg. Sie können den Ansatz später ändern.',
      pathHint: 'Danach erhalten Sie eine kurze geführte Tour im Editor in Ihrer Sprache.',
      publishReadyDescription: 'Importieren Sie fertigen Text und gehen Sie schnell zur Veröffentlichung und PDF-Export.',
      skipForNow: 'Jetzt überspringen',
      startTour: 'Erstellen und Tour starten',
      resumeIntro: 'Einführung fortsetzen',
      resumeIntroDescription: 'Setzen Sie die geführte Einrichtung dort fort, wo Sie aufgehört haben.',
      reviewIntro: 'Einführung erneut ansehen',
      tourCompleted: 'Tour abgeschlossen — viel Erfolg beim Schreiben!',
      tourSkip: 'Tour überspringen',
      tourNext: 'Weiter',
      tourBack: 'Zurück',
      tourFinish: 'Fertig',
      tourStepOptional: 'Sie können die hervorgehobene Aktion jetzt ausprobieren oder mit Weiter ohne Aktion fortfahren.',
      tourTryStep: 'Ausprobieren',
      tryActionHint: 'Probieren Sie die hervorgehobene Aktion aus, um fortzufahren.',
    },
    onboardingTour: {
      sectionsOverviewTitle: 'Kapitel',
      sectionsOverviewDesc:
        'Kapitel erscheinen hier, wenn Sie einen Kapiteltitel setzen. Wählen Sie eines, um dorthin zu springen. Ist die Liste leer, ist der Text trotzdem ein Stück.',
      bookTitleTitle: 'Buchtitel',
      bookTitleDesc:
        'Der Titel steht oben im linken Menü. Klicken Sie, um die Biografie umzubenennen. Der Autorenname steht direkt darunter.',
      privacyTitle: 'Sichtbarkeit',
      privacyDesc:
        'Sie liegt unter Werkzeuge. Klicken Sie, um ein Fenster zu öffnen, in dem Sie zwischen Privat (Standard), Familie (mit kopierbarem Link) und Öffentlich wählen.',
      editorToolsTitle: 'Werkzeuge',
      editorToolsDesc:
        'Die meisten Werkzeuge sind hier eingeklappt: Sichtbarkeit, Ihre Angaben, Notizen, Fotos, Buchstruktur und Überprüfung. Importieren und Exportieren bleiben über dieser Schaltfläche, immer sichtbar.',
      echoPanelTitle: 'Mit Echo schreiben',
      echoPanelDesc:
        'Echo steht unter der Seite. Stellen Sie Fragen oder bitten Sie um einen Entwurf. Der bereinigte Text kommt nur in die Biografie, wenn Sie ihn annehmen.',
      editSectionTitle: 'Die Seite',
      editSectionDesc:
        'Die Biografie ist eine einzige Seite. Sie können sie korrigieren, einfügen oder direkt schreiben. Echo darunter schlägt Änderungen vor und stellt Fragen. Der bereinigte Text kommt nur hinein, wenn Sie ihn annehmen.',
      chapterTitleTourTitle: 'Kapiteltitel',
      chapterTitleTourDesc:
        'Markiert eine Zeile als Kapiteltitel. Er erscheint in der Liste links und ist im PDF größer und beginnt eine neue Seite. Der Text geht auf derselben Seite weiter.',
      aiCreditsTitle: 'KI-Guthaben',
      aiCreditsDesc:
        'Dieser Zähler zeigt, wie viele KI-gestützte Aktionen Ihnen heute und diese Woche noch bleiben. Standardkonten haben tägliche und wöchentliche Limits. Sie können die KI-Funktionen in den Einstellungen ausschalten: Dabei wird Echos Gedächtnis für alle Ihre Biografien gelöscht.',
      echoVoiceTitle: 'Echo-Stimme',
      echoVoiceDesc:
        'Unter dem schwarzen Echo-Streifen liegt das Lautsprechersymbol beim Mikrofon, links vom Schreibfeld. Es schaltet gesprochene Antworten ein oder aus; sie sind anfangs aus. Sie können bis zu 60 Minuten am Stück ohne Unterbrechung sprechen.',
      echoVoiceFreeflowTitle: 'Echo-Stimme',
      echoVoiceFreeflowDesc:
        'Öffnen Sie Echo über die schwebende Schaltfläche und nutzen Sie dann das Lautsprechersymbol im Chat zum Stummschalten.',
      notesTitle: 'Notizen & Erinnerungen',
      notesDesc: 'Unter Werkzeuge. Notizen und Erinnerungen, getrennt vom veröffentlichten Text.',
      photosTitle: 'Fotos',
      photosDesc: 'Unter Werkzeuge. Bilder zur Galerie hinzufügen und bei Bedarf mit Kapiteln verknüpfen.',
      importTextTitle: 'Text importieren',
      importTextDesc: 'Immer sichtbar, direkt vor Exportieren. Text aus Word, PDF oder einer Textdatei einfügen oder hochladen.',
      exportTextTitle: 'PDF oder Text exportieren',
      exportTextDesc:
        'Exportieren ist immer unten im Seitenmenü sichtbar, neben dem Speicherstatus. Laden Sie PDF, TXT oder DOCX herunter. Das PDF ist ein Layout-Probedruck, bis die PDF-Überprüfungsphase beginnt; dort zählt jeder Download als Entwurf.',
      bookStructureTitle: 'Buchstruktur',
      bookStructureDesc: 'Unter Werkzeuge. Cover, Impressum und Layout vor dem Export festlegen.',
      reviewPublicationTitle: 'Überprüfung & Veröffentlichung',
      reviewPublicationDesc:
        'Unter Werkzeuge. Biografie zur Überprüfung einreichen, PDF-Entwürfe prüfen und veröffentlichen, wenn Sie bereit sind.',
      freeflowEditorTitle: 'Schreibbereich',
      freeflowEditorDesc:
        'Dies ist Ihr Haupt-Schreibbereich. Tippen Sie frei oder fügen Sie importierten Text ein, dann nutzen Sie die Werkzeuge im Seitenpanel.',
      echoBubbleTitle: 'Echo-Assistent',
      echoBubbleDesc:
        'Tippen Sie unten rechts auf Echo, um den KI-Assistenten beim Schreiben zu öffnen.',
      publishImportTitle: 'Text importieren',
      publishImportDesc: 'Bringen Sie Ihre fertige Biografie über Import auf die Plattform.',
      publishFinalTitle: 'Endversion',
      publishFinalDesc: 'Feilen Sie hier am Text, bevor Sie zu PDF-Entwürfen und Veröffentlichung übergehen.',
      publishExportTitle: 'Export',
      publishExportDesc: 'Exportieren Sie einen PDF-Entwurf oder eine Textkopie, um das Buch zu prüfen.',
      mobileMenuTitle: 'Kapitel- und Werkzeugmenü',
      mobileMenuDesc:
        'Auf Smartphone und Tablet tippen Sie auf das Menüsymbol links in der Kopfzeile der Seite, um Kapitel und Werkzeuge zu öffnen. Die Tour öffnet dieses Panel in den nächsten Schritten.',
      mobileSidebarOverviewHint:
        'Kapitelliste und Werkzeuge sind in diesem Panel. Auf Smartphone und Tablet öffnen Sie es mit dem Menüsymbol links in der Kopfzeile der Seite.',
      permanenceSelfTitle: 'Meine Angaben',
      permanenceSelfDesc:
        'Öffnen Sie dies, um Ihren Namen, die Geburt, die Orte, an denen Sie gelebt haben, und die Menschen, die mit Ihnen verbunden sind, festzuhalten. Das ist nicht der Text der Geschichte: es bleibt bei der Akte.',
      permanenceMemorialTitle: 'Wer diese Person war',
      permanenceMemorialDesc:
        'Öffnen Sie dies, um den Namen, Geburt und Tod, die Lebensorte und die Menschen in diesem Leben festzuhalten. Das ist nicht der Text der Geschichte: es bleibt bei der Akte.',
    },
    echo: {
      hubEmpty: 'Hallo! Ich bin Echo. Ich begleite Sie bei Ihrer Biografie — per Sprache oder Text.',
      resumeBiography: 'Fortsetzen: {title}',
      resumeButton: 'Biografie fortsetzen',
      newGuided: 'Erzählen Sie mit Echo, Ihrer persönlichen KI, die Sie Schritt für Schritt begleitet.',
      newImport: 'Ich habe bereits Text zum Importieren',
      newPublishOnly: 'Vorhandenen Text zur Veröffentlichung vorbereiten',
      myBiographies: 'Meine Biografien',
      pickBiography: 'Biografie wählen',
      untitledBiography: 'Ohne Titel',
      inputPlaceholder: 'Tippen oder Mikrofon nutzen…',
      statusListening: 'Ich höre zu…',
      statusSpeaking: 'Ich spreche…',
      statusThinking: 'Ich denke nach…',
      statusFormulatingReply: 'Ich lese, was du geschrieben hast…',
      statusWelcome: 'Tippen oder Mikrofon — ich begleite Sie',
      statusReady: 'Bereit für Ihre nächste Frage',
      statusVoiceMuted: 'Nur Text — Stimme aus',
      statusPreparingReply: 'Ich bereite dir eine Antwort vor…',
      statusReadingMessage: 'Ich arbeite noch…',
      statusWriting: 'Ich schreibe…',
      statusWaitingLines: [
        'Ich lese, was du geschrieben hast…',
        'Ich denke kurz nach…',
        'Ich bereite dir eine Antwort vor…',
        'Ich arbeite noch…',
        'Ich brauche etwas länger, aber ich habe nicht aufgehört…',
        'Ich bin noch dran, fast fertig…',
        'Danke, dass du wartest, ich mache fertig…',
      ],
      statusStillWorking: 'Ich brauche etwas länger, aber ich habe nicht aufgehört…',
      statusSlowApology: 'Danke, dass du wartest, ich mache fertig…',
      statusLoadingHistory: 'Gespräch wird geladen…',
      statusLoadingOlder: 'Frühere Nachrichten werden geladen…',
      errorGeneric: 'Etwas ist schiefgelaufen. Bitte erneut versuchen.',
      aiFeaturesDisabled:
        'Die KI-Funktionen sind ausgeschaltet. Echo und die anderen Schreibhilfen stehen wieder zur Verfügung, wenn Sie sie in den Einstellungen einschalten.',
      goToSettings: 'Zu den Einstellungen',
      errorRateLimitBurst: 'Zu viele Anfragen in kurzer Zeit. Bitte kurz warten und erneut versuchen.',
      errorRateLimitDaily: 'Sie haben das Tageslimit für Echo erreicht. Es wird um Mitternacht UTC zurückgesetzt.',
      errorNotAvailableForEdition: 'Echo ist in einer Übersetzungsausgabe nicht verfügbar.',
      openEcho: 'Echo fragen',
      assistantBar: 'Echo — dein Schreibassistent',
      panelEnlarge: 'Vergrössern',
      panelReduce: 'Verkleinern',
      panelOpen: 'Echo öffnen',
      panelClose: 'Echo schliessen',
      closeEcho: 'Schließen',
      aiToolsMenu: 'KI-Werkzeuge',
      changePath: 'Schreibweg wechseln',
      changePathTitle: 'Schreibweg ändern',
      changePathDescription: 'Ihr Inhalt bleibt erhalten. Sie können vorher exportieren.',
      exportBeforeChange: 'Zuerst Kopie exportieren',
      confirmPathChange: 'Konvertieren und fortfahren',
      onboardingWelcome: 'Willkommen bei Biography Library. Ich bin Echo — legen wir los.',
      pathChanged: 'Schreibweg aktualisiert.',
      concentrationMode: 'Konzentrationsmodus',
      exitConcentration: 'Konzentrationsmodus beenden',
      consultEcho: 'Echo',
      stopSpeaking: 'Stoppen',
      microphone: 'Mikrofon',
      recLabel: 'REC',
      recordingStopSend: 'Stoppen und senden',
      recordingElapsed: 'Aufnahme',
      recordingLimitWarning: 'Die Aufnahme endet in {seconds} Sekunden und wird automatisch gesendet.',
      recordingLimitReached: 'Das Limit von {minutes} Minuten ist erreicht: Ihre Aufnahme wurde gesendet.',
      voiceRetryTranscription: 'Transkription wiederholen',
      voiceErrorPermission: 'Zugriff auf das Mikrofon verweigert. Erlauben Sie das Mikrofon in den Browsereinstellungen und laden Sie die Seite neu.',
      voiceErrorEmpty: 'Keine Sprache erkannt. Bitte versuchen Sie es erneut.',
      voiceErrorNetwork: 'Verbindungsproblem bei der Transkription. Die Aufnahme bleibt erhalten: Tippen Sie auf Wiederholen.',
      voiceErrorServer: 'Transkription fehlgeschlagen. Die Aufnahme bleibt erhalten: Tippen Sie auf Wiederholen.',
      voiceErrorExpired: 'Ihre Sitzung ist abgelaufen. Melden Sie sich erneut an, um die Stimme zu nutzen.',
      voiceErrorTooLong: 'Die Aufnahme ist zu lang für die Transkription. Bitte nehmen Sie eine kürzere Nachricht auf.',
      voiceErrorLimitBurst: 'Zu viele Aufnahmen hintereinander. Ihre ist gespeichert: Warten Sie eine Minute und tippen Sie auf Wiederholen.',
      voiceErrorLimitDaily: 'Sie haben das Limit für Sprachaufnahmen innerhalb von 24 Stunden erreicht. Sie können mit der Tastatur weiterschreiben und die Stimme später wieder nutzen.',
      savedRecordingTitle: 'Ihre Erzählung ist gesichert',
      savedRecordingDetail: 'Aufgenommen am {when}, Dauer {length}. Sie liegt auf diesem Gerät und muss noch in Text umgewandelt werden.',
      savedRecordingDelete: 'Löschen',
      savedRecordingDeleteConfirm: 'Diese Aufnahme löschen? Sie lässt sich nicht wiederherstellen.',
      savedRecordingKeep: 'Behalten',
      muteVoice: 'Echo-Stimme stummschalten',
      unmuteVoice: 'Echo-Stimme aktivieren',
      speakingBanner: 'Echo liest vor…',
      activeSectionContext: 'Sie arbeiten an: {section}',
      sectionSwitchPrefix: '[Aktiver Abschnitt: «{section}»]',
      icebreakerHint: 'Sie können zum Beispiel fragen:',
      icebreakerDefaultSection: 'dieses Kapitel',
      insertDraftPrompt: 'Diesen Text in den Editor einfügen?',
      insertDraftConfirm: 'In den Editor einfügen',
      insertDraftDismiss: 'Später',
      insertDraftDone: 'Text im Editor eingefügt.',
      insertDraftCardTitle: 'Entwurf für {section}',
      insertDraftCardSubtitle: 'Lesen Sie den Text unten, dann fügen Sie ihn in die Biografie ein.',
      insertDraftLater: 'Später',
      insertDraftShowPreview: 'Vollständige Vorschau anzeigen',
      insertDraftHidePreview: 'Vorschau einklappen',
      insertDraftReady: 'Entwurf bereit',
      insertDraftSectionMismatch: 'Wird eingefügt in: {section} (nicht das aktuell angezeigte Kapitel).',
      insertDraftSuccessTitle: 'Text eingefügt',
      insertDraftSuccessBody: 'Der Entwurf wurde dem Editor hinzugefügt. Sie können ihn jederzeit überarbeiten.',
      insertDraftOpenEditor: 'Editor öffnen',
      insertDraftDialogTitle: 'Entwurf eingefügt',
      insertDraftDialogDescription: 'Der Text wurde zu {section} hinzugefügt. Öffnen Sie den Editor zur Kontrolle.',
      insertDraftContinueChat: 'Im Chat fortfahren',
      insertDraftPendingBadge: '{count} Entwurf einzufügen',
      insertDraftReplaceCardTitle: 'Ich ersetze eine Stelle',
      insertDraftReplaceCardSubtitle: 'Der Text unten ersetzt, was du schon geschrieben hast. Ich hänge ihn nicht unten an.',
      insertDraftReplaceConfirm: 'Ersetzen',
      insertDraftReplacedLabel: 'Anstelle von:',
      insertDraftReplaceAllCardTitle: 'Ich ersetze jedes „{from}“',
      insertDraftReplaceAllCardSubtitle: 'Auf der Seite wird jedes „{from}“ zu „{to}“.',
      insertDraftReplaceAllConfirm: 'Alle ersetzen',
      insertDraftReplaceMissing: 'Ich habe die Stelle nicht gefunden, also habe ich unten nichts hinzugefügt.',
      insertDraftLocked: 'Diese Biografie befindet sich in einem Zustand, in dem der Text nicht geändert werden kann, deshalb habe ich nichts hinzugefügt.',
      undoLastChange: 'Rückgängig',
      undoLastChangeHint: 'Setzt den Text auf den Stand vor der letzten Änderung zurück',
      loadOlderMessages: 'Ältere Nachrichten laden',
      earlierConversations: 'Frühere Gespräche',
      loadingOlderMessages: 'Laden…',
      ...getEchoGuideCopy('de'),
      icebreakerPools: getEchoIcebreakerPools('de'),
    },
  },
};

export const languageNames: Record<Language, string> = {
  en: 'English',
  de: 'Deutsch',
  fr: 'Fran\u00e7ais',
  it: 'Italiano',
};

export const languageFlags: Record<Language, string> = {
  en: '\ud83c\uddec\ud83c\udde7',
  de: '\ud83c\udde9\ud83c\uddea',
  fr: '\ud83c\uddeb\ud83c\uddf7',
  it: '\ud83c\uddee\ud83c\uddf9',
};
