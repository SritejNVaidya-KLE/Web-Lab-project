function calculateCompatibility(viewerProfile, viewerPref, candidateProfile, candidatePref) {
  if (!viewerPref || !candidatePref) {
    return {
      score: 50,
      factors: [
        {
          label: 'Profile Setup',
          matched: false,
          detail: 'Complete both preference profiles for an exact score',
        },
      ],
    };
  }

  const factors = [];
  let earned = 0;
  let totalWeight = 0;

  totalWeight += 25;
  const overlapMin = Math.max(viewerPref.budget_min, candidatePref.budget_min);
  const overlapMax = Math.min(viewerPref.budget_max, candidatePref.budget_max);
  if (overlapMin <= overlapMax) {
    earned += 25;
    factors.push({
      label: 'Budget Range',
      matched: true,
      detail: `Overlaps around ₹${overlapMin.toLocaleString()}–₹${overlapMax.toLocaleString()}`,
    });
  } else {
    const gap = overlapMin - overlapMax;
    earned += gap <= 2000 ? 12 : 0;
    factors.push({
      label: 'Budget Range',
      matched: false,
      detail: `₹${candidatePref.budget_min.toLocaleString()}–₹${candidatePref.budget_max.toLocaleString()}`,
    });
  }

  totalWeight += 20;
  const vLoc = (viewerProfile?.location || '').trim().toLowerCase();
  const cLoc = (candidateProfile?.location || '').trim().toLowerCase();
  if (vLoc && cLoc && (vLoc === cLoc || vLoc.includes(cLoc) || cLoc.includes(vLoc))) {
    earned += 20;
    factors.push({ label: 'Location', matched: true, detail: `Both prefer ${candidateProfile.location}` });
  } else {
    factors.push({ label: 'Location', matched: false, detail: candidateProfile?.location || 'Different area' });
  }

  totalWeight += 10;
  if (viewerProfile?.stay_type && viewerProfile.stay_type === candidateProfile?.stay_type) {
    earned += 10;
    factors.push({ label: 'Stay Type', matched: true, detail: `Both looking for ${candidateProfile.stay_type.toUpperCase()}` });
  } else {
    factors.push({ label: 'Stay Type', matched: false, detail: `Prefers ${(candidateProfile?.stay_type || 'flat').toUpperCase()}` });
  }

  totalWeight += 15;
  if (viewerPref.food_habit === candidatePref.food_habit || viewerPref.food_habit === 'both' || candidatePref.food_habit === 'both') {
    earned += 15;
    factors.push({ label: 'Food Habit', matched: true, detail: `Compatible (${candidatePref.food_habit})` });
  } else {
    factors.push({ label: 'Food Habit', matched: false, detail: `Prefers ${candidatePref.food_habit}` });
  }

  totalWeight += 10;
  if (viewerPref.smoking === candidatePref.smoking || viewerPref.smoking === 'prefer_not' || candidatePref.smoking === 'prefer_not') {
    earned += 10;
    factors.push({ label: 'Smoking', matched: true, detail: candidatePref.smoking === 'no' ? 'Non-smoker' : `Smoking: ${candidatePref.smoking}` });
  } else {
    factors.push({ label: 'Smoking', matched: false, detail: `Smoking: ${candidatePref.smoking}` });
  }

  totalWeight += 5;
  if (viewerPref.drinking === candidatePref.drinking || viewerPref.drinking === 'prefer_not' || candidatePref.drinking === 'prefer_not') {
    earned += 5;
    factors.push({ label: 'Drinking', matched: true, detail: `Drinking: ${candidatePref.drinking.replace('_', ' ')}` });
  } else {
    factors.push({ label: 'Drinking', matched: false, detail: `Drinking: ${candidatePref.drinking.replace('_', ' ')}` });
  }

  totalWeight += 10;
  if (viewerPref.sleep_schedule === candidatePref.sleep_schedule || viewerPref.sleep_schedule === 'flexible' || candidatePref.sleep_schedule === 'flexible') {
    earned += 10;
    factors.push({ label: 'Sleep Schedule', matched: true, detail: `${candidatePref.sleep_schedule} sleeper` });
  } else {
    factors.push({ label: 'Sleep Schedule', matched: false, detail: `${candidatePref.sleep_schedule} sleeper` });
  }

  totalWeight += 5;
  if (viewerPref.cleanliness === candidatePref.cleanliness) {
    earned += 5;
    factors.push({ label: 'Cleanliness', matched: true, detail: `${candidatePref.cleanliness} cleanliness` });
  } else {
    factors.push({ label: 'Cleanliness', matched: false, detail: `${candidatePref.cleanliness} cleanliness` });
  }

  return { score: Math.round((earned / totalWeight) * 100), factors };
}

module.exports = { calculateCompatibility };
