// Merge inside match /databases/{database}/documents in the active rules.
// Review overlapping wildcard allows before deployment. Never replace the entire rules file with this fragment.
match /schoolLicenses/{licenseId} {
  function ownerRole() {
    return request.auth != null && request.auth.token.role == 'superadmin';
  }
  function validLicense() {
    let x = request.resource.data;
    return x.keys().hasOnly(['name','plan','paused','start','end','students','teachers','used','staff','version'])
      && x.name is string && x.name.size() > 0 && x.name.size() <= 90
      && x.plan is int && x.plan in [0,1,2] && x.paused is bool
      && x.start is string && x.end is string
      && x.start.matches('^20[0-9]{2}-[0-9]{2}-[0-9]{2}$')
      && x.end.matches('^(20[0-9]{2}|2100)-[0-9]{2}-[0-9]{2}$')
      && x.start <= x.end
      && x.students is int && x.students >= 1 && x.students <= 100000
      && x.teachers is int && x.teachers >= 1 && x.teachers <= 100000
      && x.used is int && x.used >= 0 && x.used <= x.students
      && x.staff is int && x.staff >= 0 && x.staff <= x.teachers
      && x.version is int;
  }
  allow read: if ownerRole();
  allow create: if ownerRole() && validLicense() && request.resource.data.version == 1;
  allow update: if ownerRole() && validLicense() && request.resource.data.version == resource.data.version + 1;
  allow delete: if false;
}
