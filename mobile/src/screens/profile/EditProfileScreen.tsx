import { useEffect, useState } from "react";
import { Alert, View } from "react-native";
import { usePreventRemove } from "@react-navigation/native";
import { errorMessage } from "../../api/errors";
import { DateTimeField } from "../../components/fields";
import { ScrollScreen } from "../../components/Screen";
import { Button, InfoBox, TextField } from "../../components/ui";
import { useAuth, useCurrentUser } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import type { RootScreenProps } from "../../navigation/types";
import { spacing } from "../../theme";
import { toDateOnly } from "../../utils/format";
import { EMAIL_ERROR, isValidEmail } from "../../utils/validation";

const USERNAME_REGEX = /^[a-z0-9._]{3,30}$/;

export function EditProfileScreen({ navigation }: RootScreenProps<"EditProfile">) {
  const user = useCurrentUser();
  const { updateProfile } = useAuth();
  const toast = useToast();
  const [username, setUsername] = useState(user.username);
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [email, setEmail] = useState(user.email);
  const [dob, setDob] = useState<Date | null>(user.dateOfBirth ? new Date(user.dateOfBirth) : null);
  const [bio, setBio] = useState(user.bio ?? "");
  const [workplace, setWorkplace] = useState(user.workplace ?? "");
  const [school, setSchool] = useState(user.school ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Unsaved edits: compare with what is stored (same normalisation as the save).
  const dirty =
    username !== user.username ||
    firstName.trim() !== user.firstName ||
    lastName.trim() !== user.lastName ||
    email.trim().toLowerCase() !== user.email.toLowerCase() ||
    (dob ? toDateOnly(dob) : null) !== (user.dateOfBirth ? toDateOnly(new Date(user.dateOfBirth)) : null) ||
    bio.trim() !== (user.bio ?? "") ||
    workplace.trim() !== (user.workplace ?? "") ||
    school.trim() !== (user.school ?? "");
  // Set after a successful save; the effect below leaves once the guard is off.
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (leaving) navigation.goBack();
  }, [leaving, navigation]);

  /** Returns true when the profile was stored. */
  const persist = async (): Promise<boolean> => {
    if (!USERNAME_REGEX.test(username)) {
      setError("İstifadəçi adı 3–30 simvol: kiçik hərf, rəqəm, nöqtə, alt xətt");
      return false;
    }
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !dob) {
      setError("Vacib sahələri doldurun");
      return false;
    }
    if (!isValidEmail(email.trim())) {
      setError(EMAIL_ERROR);
      return false;
    }
    setSaving(true);
    setError(null);
    try {
      await updateProfile({
        username,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        dateOfBirth: toDateOnly(dob),
        bio: bio.trim(),
        workplace: workplace.trim(),
        school: school.trim(),
      });
      toast.success("Profil yeniləndi");
      return true;
    } catch (err) {
      setError(errorMessage(err));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const save = async () => {
    if (await persist()) setLeaving(true);
  };

  // Back button, swipe or hardware back with unsaved edits: Save / Discard / Cancel.
  // (Dispatching the original action from the dialog is allowed through the guard.)
  usePreventRemove(dirty && !leaving && !saving, ({ data }) => {
    Alert.alert("Dəyişikliklər saxlanmayıb", "Çıxmazdan əvvəl dəyişiklikləri yadda saxlamaq istəyirsiniz?", [
      { text: "İmtina", style: "cancel" },
      { text: "Saxlamadan çıx", style: "destructive", onPress: () => navigation.dispatch(data.action) },
      {
        text: "Yadda saxla",
        onPress: () => {
          void persist().then((ok) => {
            if (ok) navigation.dispatch(data.action);
          });
        },
      },
    ]);
  });

  return (
    <ScrollScreen keyboard>
      <TextField label="İstifadəçi adı" icon="at" value={username} onChangeText={(v) => setUsername(v.replace(/\s/g, "").toLowerCase())} autoCapitalize="none" autoCorrect={false} />
      <TextField label="Ad" value={firstName} onChangeText={setFirstName} />
      <TextField label="Soyad" value={lastName} onChangeText={setLastName} />
      <TextField label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <DateTimeField label="Doğum tarixi" mode="date" value={dob} onChange={setDob} maximumDate={new Date()} />
      <TextField label="Bio" value={bio} onChangeText={setBio} multiline maxLength={300} />
      <TextField label="İş yeri" value={workplace} onChangeText={setWorkplace} />
      <TextField label="Oxuduğunuz yer" value={school} onChangeText={setSchool} />
      {error ? (
        <View style={{ marginBottom: spacing.md }}>
          <InfoBox tone="red">{error}</InfoBox>
        </View>
      ) : null}
      <Button title="Yadda saxla" icon="checkmark" loading={saving} onPress={() => void save()} size="lg" />
    </ScrollScreen>
  );
}
