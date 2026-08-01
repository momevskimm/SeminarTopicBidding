<script setup>
import { ref } from "vue";
import { db } from "../firebase";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";

const props = defineProps({
  applicationId: { type: String, required: true },
  application: { type: Object, required: true },
  editable: { type: Boolean, default: false },
});

const emit = defineEmits(["updated"]);

const STAGES = [
  { n: 1, title: "Одобрение од продекан", who: "Продекан за настава" },
  { n: 2, title: "Одобрение за оценка", who: "Ментор" },
  { n: 3, title: "Забелешки од комисија", who: "Комисија" },
  { n: 4, title: "Услови за одбрана", who: "Студентска служба" },
  { n: 5, title: "Одбрана", who: "Ментор" },
];

const finalDocUrl = ref(props.application.finalDocUrl || "");
const committeeNote = ref("");
const defenseRoom = ref(props.application.defenseRoom || "");
const defenseDate = ref(props.application.defenseDate || "");
const saving = ref(false);

const stage = () => props.application.stage || 1;
const isDefended = () => stage() > 5;

const appRef = () => doc(db, "applications", props.applicationId);

const pushHistory = async (entry) => {
  await updateDoc(appRef(), {
    stageHistory: arrayUnion({ ...entry, at: new Date().toISOString() }),
  });
};

const advance = async (nextStage, extra = {}) => {
  saving.value = true;
  try {
    await updateDoc(appRef(), { stage: nextStage, ...extra });
    await pushHistory({ stage: stage(), action: "advance", to: nextStage });
    emit("updated");
  } finally {
    saving.value = false;
  }
};

const approveDean = () => advance(2);

const submitFinalDoc = () => {
  if (!finalDocUrl.value.trim()) return;
  advance(3, { finalDocUrl: finalDocUrl.value.trim() });
};

const acceptByCommittee = () => advance(4);

const sendBackToMentor = async () => {
  if (!committeeNote.value.trim()) return;
  saving.value = true;
  try {
    await updateDoc(appRef(), {
      stage: 2,
      committeeNote: committeeNote.value.trim(),
    });
    await pushHistory({
      stage: 3,
      action: "note",
      note: committeeNote.value.trim(),
    });
    committeeNote.value = "";
    emit("updated");
  } finally {
    saving.value = false;
  }
};

const conditionsMet = () => advance(5);

const scheduleDefense = () => {
  if (!defenseRoom.value.trim() || !defenseDate.value.trim()) return;
  advance(6, {
    defenseRoom: defenseRoom.value.trim(),
    defenseDate: defenseDate.value.trim(),
  });
};

const stateOf = (n) => {
  if (n < stage()) return "done";
  if (n === stage() && !isDefended()) return "active";
  return "upcoming";
};
</script>

<template>
  <div class="timeline">
    <div
      v-for="s in STAGES"
      :key="s.n"
      class="row"
      :class="stateOf(s.n)"
    >
      <div class="seal">
        <span v-if="stateOf(s.n) === 'done'">✓</span>
        <span v-else>{{ s.n }}</span>
      </div>

      <div class="content">
        <p class="title">{{ s.title }}</p>
        <p class="who">{{ s.who }}</p>

        <!-- read-only note from a past return-to-mentor -->
        <p
          v-if="s.n === 3 && application.committeeNote && stage() <= 3"
          class="note"
        >
          Забелешка: {{ application.committeeNote }}
        </p>

        <!-- ACTIVE STAGE ACTIONS (editable only) -->
        <div v-if="editable && stateOf(s.n) === 'active'" class="actions">
          <template v-if="s.n === 1">
            <button class="btn btn-primary" :disabled="saving" @click="approveDean">
              Одобри
            </button>
          </template>

          <template v-else-if="s.n === 2">
            <input
              v-model="finalDocUrl"
              placeholder="Линк до финалниот труд"
              class="input"
            />
            <button class="btn btn-primary" :disabled="saving" @click="submitFinalDoc">
              Прикачи и продолжи
            </button>
          </template>

          <template v-else-if="s.n === 3">
            <div class="btn-row">
              <button class="btn btn-primary" :disabled="saving" @click="acceptByCommittee">
                Прифати
              </button>
              <button class="btn btn-danger" :disabled="saving" @click="sendBackToMentor">
                Внеси забелешка
              </button>
            </div>
            <input
              v-model="committeeNote"
              placeholder="Текст на забелешката (враќа кај менторот)"
              class="input"
            />
          </template>

          <template v-else-if="s.n === 4">
            <button class="btn btn-primary" :disabled="saving" @click="conditionsMet">
              Услови исполнети
            </button>
          </template>

          <template v-else-if="s.n === 5">
            <input v-model="defenseRoom" placeholder="Просторија" class="input" />
            <input v-model="defenseDate" placeholder="Датум и време" class="input" />
            <button class="btn btn-primary" :disabled="saving" @click="scheduleDefense">
              Закажи одбрана
            </button>
          </template>
        </div>

        <p v-if="s.n === 5 && stage() > 5" class="scheduled">
          {{ application.defenseDate }} · {{ application.defenseRoom }}
        </p>
      </div>
    </div>

    <p v-if="isDefended()" class="done-banner">Дипломскиот труд е одбранет.</p>
  </div>
</template>

<style scoped>
.timeline {
  position: relative;
  padding-left: 4px;
}

.row {
  display: flex;
  gap: 16px;
  padding-bottom: 22px;
  position: relative;
}

.row:not(:last-child)::before {
  content: "";
  position: absolute;
  left: 18px;
  top: 38px;
  bottom: -4px;
  width: 1px;
  background: var(--border);
}

.row.upcoming {
  opacity: 0.45;
}

.seal {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1.5px dashed var(--ink-soft);
  color: var(--ink-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 500;
  background: var(--bg);
  flex-shrink: 0;
  z-index: 1;
}

.row.done .seal {
  border-color: var(--accent);
  color: var(--accent);
}

.row.active .seal {
  border-color: var(--accent);
  color: var(--accent);
  transform: rotate(-6deg);
}

.content {
  padding-top: 5px;
  flex: 1;
}

.title {
  font-size: 14px;
  font-weight: 500;
  color: var(--ink);
  margin: 0;
}

.who {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--ink-soft);
  margin: 2px 0 0;
}

.note {
  font-size: 13px;
  color: var(--danger);
  margin: 8px 0 0;
}

.scheduled {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent);
  margin: 6px 0 0;
}

.actions {
  margin-top: 12px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 420px;
}

.btn-row {
  display: flex;
  gap: 10px;
}

.btn {
  font-size: 13px;
  padding: 8px 16px;
  border-radius: var(--radius);
  background: transparent;
}

.btn-primary {
  border: 1px solid var(--accent);
  color: var(--accent);
}

.btn-primary:hover {
  background: var(--bg);
}

.btn-danger {
  border: 1px solid var(--danger);
  color: var(--danger);
}

.btn-danger:hover {
  background: var(--bg);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.input {
  font-size: 13px;
  padding: 8px 10px;
  border: 1px solid var(--border);
  background: var(--bg);
  border-radius: var(--radius);
  color: var(--ink);
}

.input:focus {
  outline: none;
  border-color: var(--accent);
}

.done-banner {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent);
  border-top: 1px solid var(--border);
  padding-top: 14px;
  margin-top: -6px;
}
</style>
