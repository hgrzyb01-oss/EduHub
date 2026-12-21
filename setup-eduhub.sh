#!/usr/bin/env bash
# Run manually from a clean checkout in Google Cloud Shell.
set -euo pipefail
cd "$(dirname "$0")"
project=edu-hub-d5c3c
number=611031886983
account=eduhub-publish@$project.iam.gserviceaccount.com
pool=eduhub-gh
test "$(gcloud projects describe "$project" --format='value(projectNumber)')" = "$number"
echo "EduHub: publish to $project and authorize GitHub Actions on main for Firebase Hosting and API Keys Viewer."
read -r -p "Wpisz TAK, aby opublikować i skonfigurować dostęp: " answer
[[ "$answer" == TAK ]] || exit 1
bash hosting-build.sh
(cd hosting-output && npx -y firebase-tools@14 deploy --only hosting --project "$project")
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com --project="$project"
gcloud iam service-accounts describe "$account" --project="$project" >/dev/null 2>&1 ||
  gcloud iam service-accounts create eduhub-publish --display-name="EduHub Hosting" --project="$project"
gcloud iam workload-identity-pools describe "$pool" --location=global --project="$project" >/dev/null 2>&1 ||
  gcloud iam workload-identity-pools create "$pool" --location=global --project="$project"
opts=(--project="$project" --location=global --workload-identity-pool="$pool")
condition="assertion.repository_id == '1502133449' && assertion.repository_owner_id == '363642821' && assertion.ref == 'refs/heads/main' && assertion.workflow_ref == 'hgrzyb01-oss/EduHub/.github/workflows/eduhub-hosting.yml@refs/heads/main' && (assertion.event_name == 'push' || assertion.event_name == 'workflow_dispatch')"
if gcloud iam workload-identity-pools providers describe github "${opts[@]}" >/dev/null 2>&1; then
  test "$(gcloud iam workload-identity-pools providers describe github "${opts[@]}" --format='value(attributeCondition)')" = "$condition"
else
  gcloud iam workload-identity-pools providers create-oidc github "${opts[@]}" --issuer-uri=https://token.actions.githubusercontent.com --attribute-mapping='google.subject=assertion.sub,attribute.repository_id=assertion.repository_id' --attribute-condition="$condition"
fi
for role in roles/firebasehosting.admin roles/serviceusage.apiKeysViewer; do
  gcloud projects add-iam-policy-binding "$project" --member="serviceAccount:$account" --role="$role" --condition=None --quiet >/dev/null
done
gcloud iam service-accounts add-iam-policy-binding "$account" --project="$project" --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/projects/$number/locations/global/workloadIdentityPools/$pool/attribute.repository_id/1502133449" >/dev/null
echo 'EduHub: konfiguracja zakończona. Sprawdź wdrożenie w GitHub Actions.'
