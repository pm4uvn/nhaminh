import {
  AppState,
  BankAccount,
  ChecklistItem,
  Contact,
  ContactReview,
  ContractAttachment,
  ContractInstallment,
  ContractRecord,
  DocumentRecord,
  EvidenceRecord,
  Expense,
  Floor,
  HomeProfile,
  IssueStatus,
  JournalEntry,
  JourneyPhase,
  Material,
  PhotoPin,
  PhotoShape,
  ProjectCharter,
  Room,
  Stage,
  Task,
  WbsLocation,
  WbsProject,
  WbsTask,
  WbsTaskChecklistItem,
  WbsTaskDependency,
  WbsTaskExclusion,
  WbsTaskMaterial,
} from "./types";

/** Tên toàn bộ bảng chi tiết trên Supabase, theo đúng thứ tự PHẢI insert (bảng cha trước bảng con). */
export const TABLES_IN_INSERT_ORDER = [
  "homes",
  "project_charter",
  "charter_list_items",
  "journey_phases",
  "bank_accounts",
  "floors",
  "contacts",
  "stages",
  "rooms",
  "checklist_items",
  "expenses",
  "journal_entries",
  "journal_issue_history",
  "journal_pins",
  "journal_shapes",
  "evidence_records",
  "evidence_pins",
  "evidence_shapes",
  "contact_reviews",
  "contract_records",
  "contract_installments",
  "contract_attachments",
  "documents",
  "materials",
  "tasks",
  "wbs_projects",
  "wbs_locations",
  "wbs_tasks",
  "wbs_task_dependencies",
  "wbs_task_checklists",
  "wbs_task_materials",
  "wbs_task_exclusions",
] as const;

type Row = Record<string, unknown>;
type RowsByTable = Record<(typeof TABLES_IN_INSERT_ORDER)[number], Row[]>;

const d = (v: string | undefined | null) => v ?? null;
const n = (v: number | undefined | null) => (v == null ? null : v);

/** Gộp các dòng ghim (evidence_pins/journal_pins) theo cột khóa ngoại cha. */
function groupPinsBy(rows: Row[] | undefined, foreignKey: string): Map<string, PhotoPin[]> {
  const map = new Map<string, PhotoPin[]>();
  (rows ?? []).forEach((p) => {
    const list = map.get(p[foreignKey] as string) ?? [];
    list.push({
      id: p.id as string,
      x: Number(p.x),
      y: Number(p.y),
      label: p.label as string,
      note: (p.note as string) ?? undefined,
    });
    map.set(p[foreignKey] as string, list);
  });
  return map;
}

/** Gộp các dòng khoanh vùng/vẽ (evidence_shapes/journal_shapes) theo cột khóa ngoại cha. */
function groupShapesBy(rows: Row[] | undefined, foreignKey: string): Map<string, PhotoShape[]> {
  const map = new Map<string, PhotoShape[]>();
  (rows ?? []).forEach((s) => {
    const list = map.get(s[foreignKey] as string) ?? [];
    list.push({
      id: s.id as string,
      type: s.type as PhotoShape["type"],
      points: s.points as PhotoShape["points"],
      label: s.label as string,
      note: (s.note as string) ?? undefined,
    });
    map.set(s[foreignKey] as string, list);
  });
  return map;
}

/**
 * Tách AppState thành dữ liệu từng bảng (đã gắn user_id + home_id), theo
 * đúng thứ tự insert. `homeId` xác định dòng dữ liệu thuộc về NGÔI NHÀ nào
 * (1 tài khoản có thể có nhiều nhà) — bảng "homes" tự dùng id của chính nó,
 * không cần cột home_id riêng.
 */
export function flattenAppState(state: AppState, userId: string, homeId: string): RowsByTable {
  const out: RowsByTable = {
    homes: [],
    project_charter: [],
    charter_list_items: [],
    journey_phases: [],
    bank_accounts: [],
    floors: [],
    contacts: [],
    stages: [],
    rooms: [],
    checklist_items: [],
    expenses: [],
    journal_entries: [],
    journal_issue_history: [],
    journal_pins: [],
    journal_shapes: [],
    evidence_records: [],
    evidence_pins: [],
    evidence_shapes: [],
    contact_reviews: [],
    contract_records: [],
    contract_installments: [],
    contract_attachments: [],
    documents: [],
    materials: [],
    tasks: [],
    wbs_projects: [],
    wbs_locations: [],
    wbs_tasks: [],
    wbs_task_dependencies: [],
    wbs_task_checklists: [],
    wbs_task_materials: [],
    wbs_task_exclusions: [],
  };

  if (state.homeProfile) {
    const h = state.homeProfile;
    out.homes.push({
      id: h.id,
      user_id: userId,
      name: h.name,
      type: h.type,
      budget: h.budget,
      start_date: d(h.startDate),
      created_at: h.createdAt,
      location_lat: h.location ? h.location.lat : null,
      location_lng: h.location ? h.location.lng : null,
      location_address: h.location ? d(h.location.address) : null,
      representative: d(h.representative),
      target_end_date: d(h.targetEndDate),
      contingency: n(h.contingency),
      user_role: d(h.userRole),
      category_estimates: h.categoryEstimates ?? null,
    });
  }

  if (state.projectCharter) {
    const c = state.projectCharter;
    out.project_charter.push({
      user_id: userId,
      home_id: homeId,
      purpose: d(c.goals.purpose),
      purpose_other: d(c.goals.purposeOther),
      expected_occupants: n(c.goals.expectedOccupants),
      family_expectations: d(c.goals.familyExpectations),
      priorities: c.goals.priorities,
      land_area_m2: n(c.scope.landAreaM2),
      ground_floor_area_m2: n(c.scope.groundFloorAreaM2),
      total_floor_area_m2: n(c.scope.totalFloorAreaM2),
      above_ground_floors: n(c.scope.aboveGroundFloors),
      basement_floors: n(c.scope.basementFloors),
      bedrooms: n(c.scope.bedrooms),
      bathrooms: n(c.scope.bathrooms),
      style: d(c.scope.style),
      scope_included: c.scope.scopeIncluded,
      scope_excluded_note: d(c.scope.scopeExcludedNote),
      renovation_area_note: d(c.scope.renovationAreaNote),
      current_phase_id: d(c.currentPhaseId),
    });
    c.goals.mustHaves.forEach((item, i) =>
      out.charter_list_items.push({
        id: item.id,
        user_id: userId,
      home_id: homeId,
        kind: "must_have",
        text_value: item.text,
        seq: i,
      })
    );
    c.goals.completionCriteria.forEach((item, i) =>
      out.charter_list_items.push({
        id: item.id,
        user_id: userId,
      home_id: homeId,
        kind: "completion_criteria",
        text_value: item.text,
        seq: i,
      })
    );
    c.journeyPhases.forEach((p) =>
      out.journey_phases.push({
        id: p.id,
        user_id: userId,
      home_id: homeId,
        template_key: p.templateKey,
        order: p.order,
        name: p.name,
        description: p.description,
        applicable: p.applicable,
        start_date: d(p.startDate),
        end_date: d(p.endDate),
        outcome: d(p.outcome),
        status: p.status,
        linked_stage_ids: p.linkedStageIds ?? [],
      })
    );
  }

  state.bankAccounts.forEach((a) =>
    out.bank_accounts.push({
      id: a.id,
      user_id: userId,
      home_id: homeId,
      bank_name: a.bankName,
      account_number: a.accountNumber,
      account_holder: d(a.accountHolder),
      note: d(a.note),
    })
  );

  state.floors.forEach((f) =>
    out.floors.push({
      id: f.id,
      user_id: userId,
      home_id: homeId,
      order: f.order,
      name: f.name,
      area_m2: n(f.areaM2),
    })
  );

  state.rooms.forEach((r) =>
    out.rooms.push({
      id: r.id,
      user_id: userId,
      home_id: homeId,
      name: r.name,
      floor_id: d(r.floorId),
      kind: d(r.kind),
      area_m2: n(r.areaM2),
      area_manual: r.areaManual ?? false,
    })
  );

  state.contacts.forEach((c) => {
    out.contacts.push({
      id: c.id,
      user_id: userId,
      home_id: homeId,
      name: c.name,
      role: c.role,
      phone: d(c.phone),
      bank_name: d(c.bankName),
      bank_account_number: d(c.bankAccountNumber),
      bank_account_holder: d(c.bankAccountHolder),
    });
    c.reviews.forEach((rv) =>
      out.contact_reviews.push({
        id: rv.id,
        contact_id: c.id,
        user_id: userId,
      home_id: homeId,
        date: rv.date,
        stage_id: d(rv.stageId),
        rating: rv.rating,
        note: d(rv.note),
      })
    );
  });

  state.stages.forEach((s) => {
    out.stages.push({
      id: s.id,
      user_id: userId,
      home_id: homeId,
      order: s.order,
      name: s.name,
      description: s.description,
      status: s.status,
      start_date: d(s.startDate),
      end_date: d(s.endDate),
      note: d(s.note),
      payment_confirmed: !!s.paymentConfirmed,
      asked_question_ids: s.askedQuestionIds ?? [],
    });
    s.checklist.forEach((ci) =>
      out.checklist_items.push({
        id: ci.id,
        stage_id: s.id,
        user_id: userId,
      home_id: homeId,
        title: ci.title,
        done: ci.done,
        is_custom: !!ci.isCustom,
      })
    );
  });

  state.expenses.forEach((e) =>
    out.expenses.push({
      id: e.id,
      user_id: userId,
      home_id: homeId,
      amount: e.amount,
      description: e.description,
      category: e.category,
      date: e.date,
      note: d(e.note),
      attachment_name: d(e.attachmentName),
      bank_account_id: d(e.bankAccountId),
      sepay_transaction_id: d(e.sepayTransactionId),
      is_change_order: !!e.isChangeOrder,
      stage_id: d(e.stageId),
      checklist_item_id: d(e.checklistItemId),
    })
  );

  state.journal.forEach((j) => {
    out.journal_entries.push({
      id: j.id,
      user_id: userId,
      home_id: homeId,
      date: j.date,
      caption: j.caption,
      type: j.type,
      photo_seed: d(j.photoSeed),
      photo_url: d(j.photoUrl),
      stage_id: d(j.stageId),
      checklist_item_id: d(j.checklistItemId),
      area: d(j.area),
      room_id: d(j.roomId),
      is_issue: !!j.isIssue,
      issue_status: d(j.issueStatus),
      comments: j.comments ?? [],
    });
    (j.issueHistory ?? []).forEach((h, i) =>
      out.journal_issue_history.push({
        journal_id: j.id,
        user_id: userId,
      home_id: homeId,
        date: h.date,
        status: h.status,
        note: d(h.note),
        seq: i,
      })
    );
    (j.pins ?? []).forEach((p) =>
      out.journal_pins.push({
        id: p.id,
        journal_id: j.id,
        user_id: userId,
        home_id: homeId,
        x: p.x,
        y: p.y,
        label: p.label,
        note: d(p.note),
      })
    );
    (j.shapes ?? []).forEach((s) =>
      out.journal_shapes.push({
        id: s.id,
        journal_id: j.id,
        user_id: userId,
        home_id: homeId,
        type: s.type,
        points: s.points,
        label: s.label,
        note: d(s.note),
      })
    );
  });

  state.evidenceRecords.forEach((e) => {
    out.evidence_records.push({
      id: e.id,
      user_id: userId,
      home_id: homeId,
      room_id: e.roomId,
      checkpoint_type: e.checkpointType,
      photo_url: d(e.photoUrl),
      photo_seed: d(e.photoSeed),
      date: e.date,
      confirmed_by: d(e.confirmedBy),
    });
    e.pins.forEach((p) =>
      out.evidence_pins.push({
        id: p.id,
        evidence_id: e.id,
        user_id: userId,
      home_id: homeId,
        x: p.x,
        y: p.y,
        label: p.label,
        note: d(p.note),
      })
    );
    (e.shapes ?? []).forEach((s) =>
      out.evidence_shapes.push({
        id: s.id,
        evidence_id: e.id,
        user_id: userId,
        home_id: homeId,
        type: s.type,
        points: s.points,
        label: s.label,
        note: d(s.note),
      })
    );
  });

  state.contractRecords.forEach((c) => {
    out.contract_records.push({
      id: c.id,
      user_id: userId,
      home_id: homeId,
      contract_number: c.contractNumber,
      title: c.title,
      contact_id: d(c.contactId),
      value: c.value,
      vat_percent: c.vatPercent,
      signed_date: d(c.signedDate),
      completion_date: d(c.completionDate),
      status: c.status,
      note: d(c.note),
      category: d(c.category),
    });
    c.installments.forEach((i) =>
      out.contract_installments.push({
        id: i.id,
        contract_id: c.id,
        user_id: userId,
      home_id: homeId,
        label: i.label,
        amount: i.amount,
        paid: i.paid,
        paid_date: d(i.paidDate),
        expense_id: d(i.expenseId),
        due_date: d(i.dueDate),
        stage_id: d(i.stageId),
      })
    );
    c.attachments.forEach((a) =>
      out.contract_attachments.push({
        id: a.id,
        contract_id: c.id,
        user_id: userId,
      home_id: homeId,
        name: a.name,
        mime_type: a.mimeType,
        data_url: a.dataUrl,
        kind: a.kind,
        added_date: a.addedDate,
      })
    );
  });

  state.documents.forEach((doc) =>
    out.documents.push({
      id: doc.id,
      user_id: userId,
      home_id: homeId,
      name: doc.name,
      category: doc.category,
      added_date: doc.addedDate,
    })
  );

  state.materials.forEach((m) =>
    out.materials.push({
      id: m.id,
      user_id: userId,
      home_id: homeId,
      name: m.name,
      code: m.code,
      supplier: d(m.supplier),
      price: n(m.price),
      status: m.status,
      photo_seed: d(m.photoSeed),
      photo_url: d(m.photoUrl),
    })
  );

  state.tasks.forEach((t) =>
    out.tasks.push({
      id: t.id,
      user_id: userId,
      home_id: homeId,
      title: t.title,
      due_label: d(t.dueLabel),
      done: t.done,
    })
  );

  if (state.wbsProject) {
    const p = state.wbsProject;
    out.wbs_projects.push({
      id: p.id,
      user_id: userId,
      home_id: homeId,
      template_version_id: p.templateVersionId,
      building_type: p.buildingType,
      selected_phases: p.selectedPhases,
      flags: p.flags,
      foundation_type: d(p.foundationType),
      roof_types: p.roofTypes,
      pending_flags: p.pendingFlags,
      status: p.status,
      created_at: p.createdAt,
    });
  }

  state.wbsLocations.forEach((l) =>
    out.wbs_locations.push({
      id: l.id,
      user_id: userId,
      home_id: homeId,
      project_id: l.projectId,
      parent_id: d(l.parentId),
      type: l.type,
      sub_type: d(l.subType),
      key: l.key,
      name: l.name,
      location_key: l.locationKey,
    })
  );

  state.wbsTasks.forEach((t) =>
    out.wbs_tasks.push({
      id: t.id,
      user_id: userId,
      home_id: homeId,
      project_id: t.projectId,
      template_version_id: d(t.templateVersionId),
      template_code: d(t.templateCode),
      location_id: d(t.locationId),
      source_location_key: t.sourceLocationKey,
      phase_code: t.phaseCode,
      work_package_code: d(t.workPackageCode),
      name: t.name,
      unit: d(t.unit),
      quantity: n(t.quantity),
      planned_start: d(t.plannedStart),
      planned_end: d(t.plannedEnd),
      actual_start: d(t.actualStart),
      actual_end: d(t.actualEnd),
      progress: t.progress,
      status: t.status,
      owner_contact_id: d(t.ownerContactId),
      inspection_required: t.inspectionRequired,
      weight: n(t.weight),
      is_custom: t.isCustom,
      notes: d(t.notes),
      created_at: t.createdAt,
      material_categories: t.materialCategories,
    })
  );

  state.wbsTaskDependencies.forEach((dep) =>
    out.wbs_task_dependencies.push({
      id: dep.id,
      user_id: userId,
      home_id: homeId,
      project_id: dep.projectId,
      predecessor_task_id: dep.predecessorTaskId,
      successor_task_id: dep.successorTaskId,
      type: dep.type,
      lag_days: n(dep.lagDays),
    })
  );

  state.wbsTaskChecklists.forEach((c) =>
    out.wbs_task_checklists.push({
      id: c.id,
      user_id: userId,
      home_id: homeId,
      task_id: c.taskId,
      name_vi: c.nameVi,
      required: c.required,
      status: c.status,
      na_reason: d(c.naReason),
      reviewer: d(c.reviewer),
      reviewed_at: d(c.reviewedAt),
      evidence_photo_url: d(c.evidencePhotoUrl),
      sort_order: c.sortOrder,
    })
  );

  state.wbsTaskMaterials.forEach((m) =>
    out.wbs_task_materials.push({
      id: m.id,
      user_id: userId,
      home_id: homeId,
      task_id: m.taskId,
      category_key: m.categoryKey,
      source_namespace: d(m.sourceNamespace),
      source_product_id: d(m.sourceProductId),
      source_price_id: d(m.sourcePriceId),
      name_snapshot: d(m.nameSnapshot),
      unit: d(m.unit),
      price_snapshot: n(m.priceSnapshot),
      currency: m.currency,
      vat_basis: d(m.vatBasis),
      region: d(m.region),
      effective_date: d(m.effectiveDate),
      source_status: d(m.sourceStatus),
      quantity: n(m.quantity),
      created_at: m.createdAt,
    })
  );

  state.wbsTaskExclusions.forEach((e) =>
    out.wbs_task_exclusions.push({
      id: e.id,
      user_id: userId,
      home_id: homeId,
      project_id: e.projectId,
      template_code: e.templateCode,
      source_location_key: e.sourceLocationKey,
      created_at: e.createdAt,
    })
  );

  return out;
}

/** Ghép dữ liệu đọc từ các bảng chi tiết lại thành 1 AppState — ngược lại với flattenAppState. */
export function reconstructAppState(rows: Partial<RowsByTable>): AppState {
  const homeRow = rows.homes?.[0];
  const homeProfile: HomeProfile | null = homeRow
    ? {
        id: homeRow.id as string,
        name: homeRow.name as string,
        type: homeRow.type as HomeProfile["type"],
        budget: Number(homeRow.budget),
        startDate: (homeRow.start_date as string) ?? undefined,
        createdAt: homeRow.created_at as string,
        location:
          homeRow.location_lat != null && homeRow.location_lng != null
            ? {
                lat: homeRow.location_lat as number,
                lng: homeRow.location_lng as number,
                address: (homeRow.location_address as string) ?? undefined,
              }
            : undefined,
        representative: (homeRow.representative as string) ?? undefined,
        targetEndDate: (homeRow.target_end_date as string) ?? undefined,
        contingency: homeRow.contingency != null ? Number(homeRow.contingency) : undefined,
        userRole: (homeRow.user_role as HomeProfile["userRole"]) ?? undefined,
        categoryEstimates:
          (homeRow.category_estimates as HomeProfile["categoryEstimates"]) ?? undefined,
      }
    : null;

  const charterRow = rows.project_charter?.[0];
  const listItems = rows.charter_list_items ?? [];
  const toListItems = (kind: string): { id: string; text: string }[] =>
    listItems
      .filter((r) => r.kind === kind)
      .sort((a, b) => (a.seq as number) - (b.seq as number))
      .map((r) => ({ id: r.id as string, text: r.text_value as string }));

  const projectCharter: ProjectCharter | null = charterRow
    ? {
        goals: {
          purpose: (charterRow.purpose as ProjectCharter["goals"]["purpose"]) ?? undefined,
          purposeOther: (charterRow.purpose_other as string) ?? undefined,
          expectedOccupants:
            charterRow.expected_occupants != null ? Number(charterRow.expected_occupants) : undefined,
          familyExpectations: (charterRow.family_expectations as string) ?? undefined,
          priorities: (charterRow.priorities as ProjectCharter["goals"]["priorities"]) ?? [],
          mustHaves: toListItems("must_have"),
          completionCriteria: toListItems("completion_criteria"),
        },
        scope: {
          landAreaM2: charterRow.land_area_m2 != null ? Number(charterRow.land_area_m2) : undefined,
          groundFloorAreaM2:
            charterRow.ground_floor_area_m2 != null ? Number(charterRow.ground_floor_area_m2) : undefined,
          totalFloorAreaM2:
            charterRow.total_floor_area_m2 != null ? Number(charterRow.total_floor_area_m2) : undefined,
          aboveGroundFloors:
            charterRow.above_ground_floors != null ? Number(charterRow.above_ground_floors) : undefined,
          basementFloors:
            charterRow.basement_floors != null ? Number(charterRow.basement_floors) : undefined,
          bedrooms: charterRow.bedrooms != null ? Number(charterRow.bedrooms) : undefined,
          bathrooms: charterRow.bathrooms != null ? Number(charterRow.bathrooms) : undefined,
          style: (charterRow.style as string) ?? undefined,
          scopeIncluded: (charterRow.scope_included as ProjectCharter["scope"]["scopeIncluded"]) ?? [],
          scopeExcludedNote: (charterRow.scope_excluded_note as string) ?? undefined,
          renovationAreaNote: (charterRow.renovation_area_note as string) ?? undefined,
        },
        journeyPhases: (rows.journey_phases ?? [])
          .slice()
          .sort((a, b) => (a.order as number) - (b.order as number))
          .map(
            (p): JourneyPhase => ({
              id: p.id as string,
              templateKey: p.template_key as string,
              order: p.order as number,
              name: p.name as string,
              description: p.description as string,
              applicable: p.applicable as boolean,
              startDate: (p.start_date as string) ?? undefined,
              endDate: (p.end_date as string) ?? undefined,
              outcome: (p.outcome as string) ?? undefined,
              status: p.status as JourneyPhase["status"],
              linkedStageIds: (p.linked_stage_ids as string[]) ?? undefined,
            })
          ),
        currentPhaseId: (charterRow.current_phase_id as string) ?? null,
      }
    : null;

  const bankAccounts: BankAccount[] = (rows.bank_accounts ?? []).map((a) => ({
    id: a.id as string,
    bankName: a.bank_name as string,
    accountNumber: a.account_number as string,
    accountHolder: (a.account_holder as string) ?? undefined,
    note: (a.note as string) ?? undefined,
  }));

  const floors: Floor[] = (rows.floors ?? [])
    .slice()
    .sort((a, b) => (a.order as number) - (b.order as number))
    .map((f) => ({
      id: f.id as string,
      order: f.order as number,
      name: f.name as string,
      areaM2: f.area_m2 != null ? Number(f.area_m2) : undefined,
    }));

  const rooms: Room[] = (rows.rooms ?? []).map((r) => ({
    id: r.id as string,
    name: r.name as string,
    floorId: (r.floor_id as string) ?? undefined,
    kind: (r.kind as Room["kind"]) ?? undefined,
    areaM2: r.area_m2 != null ? Number(r.area_m2) : undefined,
    areaManual: r.area_manual === true,
  }));

  const reviewsByContact = new Map<string, ContactReview[]>();
  (rows.contact_reviews ?? []).forEach((rv) => {
    const list = reviewsByContact.get(rv.contact_id as string) ?? [];
    list.push({
      id: rv.id as string,
      date: rv.date as string,
      stageId: (rv.stage_id as string) ?? undefined,
      rating: rv.rating as number,
      note: (rv.note as string) ?? undefined,
    });
    reviewsByContact.set(rv.contact_id as string, list);
  });
  const contacts: Contact[] = (rows.contacts ?? []).map((c) => ({
    id: c.id as string,
    name: c.name as string,
    role: c.role as string,
    phone: (c.phone as string) ?? undefined,
    reviews: reviewsByContact.get(c.id as string) ?? [],
    bankName: (c.bank_name as string) ?? undefined,
    bankAccountNumber: (c.bank_account_number as string) ?? undefined,
    bankAccountHolder: (c.bank_account_holder as string) ?? undefined,
  }));

  const checklistByStage = new Map<string, ChecklistItem[]>();
  (rows.checklist_items ?? []).forEach((ci) => {
    const list = checklistByStage.get(ci.stage_id as string) ?? [];
    list.push({
      id: ci.id as string,
      title: ci.title as string,
      done: ci.done as boolean,
      isCustom: (ci.is_custom as boolean) ?? undefined,
    });
    checklistByStage.set(ci.stage_id as string, list);
  });
  const stages: Stage[] = (rows.stages ?? [])
    .slice()
    .sort((a, b) => (a.order as number) - (b.order as number))
    .map((s) => ({
      id: s.id as string,
      order: s.order as number,
      name: s.name as string,
      description: s.description as string,
      status: s.status as Stage["status"],
      startDate: (s.start_date as string) ?? undefined,
      endDate: (s.end_date as string) ?? undefined,
      note: (s.note as string) ?? undefined,
      checklist: checklistByStage.get(s.id as string) ?? [],
      paymentConfirmed: (s.payment_confirmed as boolean) ?? undefined,
      askedQuestionIds: (s.asked_question_ids as string[]) ?? undefined,
    }));

  const expenses: Expense[] = (rows.expenses ?? []).map((e) => ({
    id: e.id as string,
    amount: Number(e.amount),
    description: e.description as string,
    category: e.category as Expense["category"],
    date: e.date as string,
    note: (e.note as string) ?? undefined,
    attachmentName: (e.attachment_name as string) ?? undefined,
    bankAccountId: (e.bank_account_id as string) ?? undefined,
    sepayTransactionId: (e.sepay_transaction_id as string) ?? undefined,
    isChangeOrder: (e.is_change_order as boolean) ?? undefined,
    stageId: (e.stage_id as string) ?? undefined,
    checklistItemId: (e.checklist_item_id as string) ?? undefined,
  }));

  const issueHistoryByJournal = new Map<
    string,
    { date: string; status: IssueStatus; note?: string }[]
  >();
  (rows.journal_issue_history ?? [])
    .slice()
    .sort((a, b) => (a.seq as number) - (b.seq as number))
    .forEach((h) => {
      const list = issueHistoryByJournal.get(h.journal_id as string) ?? [];
      list.push({
        date: h.date as string,
        status: h.status as IssueStatus,
        note: (h.note as string) ?? undefined,
      });
      issueHistoryByJournal.set(h.journal_id as string, list);
    });
  const pinsByJournal = groupPinsBy(rows.journal_pins, "journal_id");
  const shapesByJournal = groupShapesBy(rows.journal_shapes, "journal_id");
  const journal: JournalEntry[] = (rows.journal_entries ?? []).map((j) => ({
    id: j.id as string,
    date: j.date as string,
    caption: j.caption as string,
    type: j.type as JournalEntry["type"],
    photoSeed: (j.photo_seed as string) ?? undefined,
    photoUrl: (j.photo_url as string) ?? undefined,
    stageId: (j.stage_id as string) ?? undefined,
    checklistItemId: (j.checklist_item_id as string) ?? undefined,
    area: (j.area as string) ?? undefined,
    roomId: (j.room_id as string) ?? undefined,
    isIssue: (j.is_issue as boolean) ?? undefined,
    issueStatus: (j.issue_status as JournalEntry["issueStatus"]) ?? undefined,
    issueHistory: issueHistoryByJournal.get(j.id as string) ?? undefined,
    comments: (j.comments as JournalEntry["comments"]) ?? undefined,
    pins: pinsByJournal.get(j.id as string) ?? [],
    shapes: shapesByJournal.get(j.id as string) ?? [],
  }));

  const pinsByEvidence = groupPinsBy(rows.evidence_pins, "evidence_id");
  const shapesByEvidence = groupShapesBy(rows.evidence_shapes, "evidence_id");
  const evidenceRecords: EvidenceRecord[] = (rows.evidence_records ?? []).map((e) => ({
    id: e.id as string,
    roomId: e.room_id as string,
    checkpointType: e.checkpoint_type as EvidenceRecord["checkpointType"],
    photoUrl: (e.photo_url as string) ?? undefined,
    photoSeed: (e.photo_seed as string) ?? undefined,
    date: e.date as string,
    confirmedBy: (e.confirmed_by as string) ?? undefined,
    pins: pinsByEvidence.get(e.id as string) ?? [],
    shapes: shapesByEvidence.get(e.id as string) ?? [],
  }));

  const installmentsByContract = new Map<string, ContractInstallment[]>();
  (rows.contract_installments ?? []).forEach((i) => {
    const list = installmentsByContract.get(i.contract_id as string) ?? [];
    list.push({
      id: i.id as string,
      label: i.label as string,
      amount: Number(i.amount),
      paid: i.paid as boolean,
      paidDate: (i.paid_date as string) ?? undefined,
      expenseId: (i.expense_id as string) ?? undefined,
      dueDate: (i.due_date as string) ?? undefined,
      stageId: (i.stage_id as string) ?? undefined,
    });
    installmentsByContract.set(i.contract_id as string, list);
  });
  const attachmentsByContract = new Map<string, ContractAttachment[]>();
  (rows.contract_attachments ?? []).forEach((a) => {
    const list = attachmentsByContract.get(a.contract_id as string) ?? [];
    list.push({
      id: a.id as string,
      name: a.name as string,
      mimeType: a.mime_type as string,
      dataUrl: a.data_url as string,
      kind: a.kind as ContractAttachment["kind"],
      addedDate: a.added_date as string,
    });
    attachmentsByContract.set(a.contract_id as string, list);
  });
  const contractRecords: ContractRecord[] = (rows.contract_records ?? []).map((c) => ({
    id: c.id as string,
    contractNumber: c.contract_number as string,
    title: c.title as string,
    contactId: (c.contact_id as string) ?? undefined,
    value: Number(c.value),
    vatPercent: Number(c.vat_percent),
    signedDate: (c.signed_date as string) ?? undefined,
    completionDate: (c.completion_date as string) ?? undefined,
    status: c.status as ContractRecord["status"],
    installments: installmentsByContract.get(c.id as string) ?? [],
    attachments: attachmentsByContract.get(c.id as string) ?? [],
    note: (c.note as string) ?? undefined,
    category: (c.category as ContractRecord["category"]) ?? undefined,
  }));

  const documents: DocumentRecord[] = (rows.documents ?? []).map((doc) => ({
    id: doc.id as string,
    name: doc.name as string,
    category: doc.category as DocumentRecord["category"],
    addedDate: doc.added_date as string,
  }));

  const materials: Material[] = (rows.materials ?? []).map((m) => ({
    id: m.id as string,
    name: m.name as string,
    code: m.code as string,
    supplier: (m.supplier as string) ?? undefined,
    price: m.price != null ? Number(m.price) : undefined,
    status: m.status as Material["status"],
    photoSeed: (m.photo_seed as string) ?? undefined,
    photoUrl: (m.photo_url as string) ?? undefined,
  }));

  const tasks: Task[] = (rows.tasks ?? []).map((t) => ({
    id: t.id as string,
    title: t.title as string,
    dueLabel: (t.due_label as string) ?? undefined,
    done: t.done as boolean,
  }));

  const wbsProjectRow = rows.wbs_projects?.[0];
  const wbsProject: WbsProject | null = wbsProjectRow
    ? {
        id: wbsProjectRow.id as string,
        templateVersionId: wbsProjectRow.template_version_id as string,
        buildingType: wbsProjectRow.building_type as string,
        selectedPhases: (wbsProjectRow.selected_phases as string[]) ?? [],
        flags: (wbsProjectRow.flags as string[]) ?? [],
        foundationType: (wbsProjectRow.foundation_type as string) ?? undefined,
        roofTypes: (wbsProjectRow.roof_types as string[]) ?? [],
        pendingFlags: (wbsProjectRow.pending_flags as string[]) ?? [],
        status: wbsProjectRow.status as string,
        createdAt: wbsProjectRow.created_at as string,
      }
    : null;

  const wbsLocations: WbsLocation[] = (rows.wbs_locations ?? []).map((l) => ({
    id: l.id as string,
    projectId: l.project_id as string,
    parentId: (l.parent_id as string) ?? undefined,
    type: l.type as string,
    subType: (l.sub_type as string) ?? undefined,
    key: l.key as string,
    name: l.name as string,
    locationKey: l.location_key as string,
  }));

  const wbsTasks: WbsTask[] = (rows.wbs_tasks ?? []).map((t) => ({
    id: t.id as string,
    projectId: t.project_id as string,
    templateVersionId: (t.template_version_id as string) ?? undefined,
    templateCode: (t.template_code as string) ?? undefined,
    locationId: (t.location_id as string) ?? undefined,
    sourceLocationKey: t.source_location_key as string,
    phaseCode: t.phase_code as string,
    workPackageCode: (t.work_package_code as string) ?? undefined,
    name: t.name as string,
    unit: (t.unit as string) ?? undefined,
    quantity: t.quantity != null ? Number(t.quantity) : undefined,
    plannedStart: (t.planned_start as string) ?? undefined,
    plannedEnd: (t.planned_end as string) ?? undefined,
    actualStart: (t.actual_start as string) ?? undefined,
    actualEnd: (t.actual_end as string) ?? undefined,
    progress: Number(t.progress ?? 0),
    status: t.status as WbsTask["status"],
    ownerContactId: (t.owner_contact_id as string) ?? undefined,
    inspectionRequired: t.inspection_required as boolean,
    weight: t.weight != null ? Number(t.weight) : undefined,
    isCustom: t.is_custom as boolean,
    notes: (t.notes as string) ?? undefined,
    createdAt: t.created_at as string,
    materialCategories: (t.material_categories as string[]) ?? [],
  }));

  const wbsTaskDependencies: WbsTaskDependency[] = (rows.wbs_task_dependencies ?? []).map((dep) => ({
    id: dep.id as string,
    projectId: dep.project_id as string,
    predecessorTaskId: dep.predecessor_task_id as string,
    successorTaskId: dep.successor_task_id as string,
    type: dep.type as string,
    lagDays: dep.lag_days != null ? Number(dep.lag_days) : undefined,
  }));

  const wbsTaskChecklists: WbsTaskChecklistItem[] = (rows.wbs_task_checklists ?? []).map((c) => ({
    id: c.id as string,
    taskId: c.task_id as string,
    nameVi: c.name_vi as string,
    required: c.required as boolean,
    status: c.status as WbsTaskChecklistItem["status"],
    naReason: (c.na_reason as string) ?? undefined,
    reviewer: (c.reviewer as string) ?? undefined,
    reviewedAt: (c.reviewed_at as string) ?? undefined,
    evidencePhotoUrl: (c.evidence_photo_url as string) ?? undefined,
    sortOrder: Number(c.sort_order ?? 0),
  }));

  const wbsTaskMaterials: WbsTaskMaterial[] = (rows.wbs_task_materials ?? []).map((m) => ({
    id: m.id as string,
    taskId: m.task_id as string,
    categoryKey: m.category_key as string,
    sourceNamespace: (m.source_namespace as string) ?? undefined,
    sourceProductId: (m.source_product_id as string) ?? undefined,
    sourcePriceId: (m.source_price_id as string) ?? undefined,
    nameSnapshot: (m.name_snapshot as string) ?? undefined,
    unit: (m.unit as string) ?? undefined,
    priceSnapshot: m.price_snapshot != null ? Number(m.price_snapshot) : undefined,
    currency: (m.currency as string) ?? "VND",
    vatBasis: (m.vat_basis as string) ?? undefined,
    region: (m.region as string) ?? undefined,
    effectiveDate: (m.effective_date as string) ?? undefined,
    sourceStatus: (m.source_status as string) ?? undefined,
    quantity: m.quantity != null ? Number(m.quantity) : undefined,
    createdAt: m.created_at as string,
  }));

  const wbsTaskExclusions: WbsTaskExclusion[] = (rows.wbs_task_exclusions ?? []).map((e) => ({
    id: e.id as string,
    projectId: e.project_id as string,
    templateCode: e.template_code as string,
    sourceLocationKey: e.source_location_key as string,
    createdAt: e.created_at as string,
  }));

  return {
    onboardingDone: !!homeProfile,
    homeProfile,
    expenses,
    stages,
    journal,
    documents,
    materials,
    tasks,
    contacts,
    contractRecords,
    rooms,
    floors,
    evidenceRecords,
    projectCharter,
    bankAccounts,
    wbsProject,
    wbsLocations,
    wbsTasks,
    wbsTaskDependencies,
    wbsTaskChecklists,
    wbsTaskMaterials,
    wbsTaskExclusions,
  };
}
