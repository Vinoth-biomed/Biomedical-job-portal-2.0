
(() => {
  const cfg = window.BIOMED_CONFIG || {};

  const client = window.supabase?.createClient(
    cfg.SUPABASE_URL,
    cfg.SUPABASE_ANON_KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: window.localStorage
      }
    }
  );

  const $ = id => document.getElementById(id);

  let user = null;
  let jobs = [];

  const msg = (id, text) => {
    $(id).textContent = text;
  };

  const ready = () =>
    !!client &&
    cfg.SUPABASE_URL?.startsWith("https://") &&
    !cfg.SUPABASE_URL.includes("YOUR_PROJECT") &&
    cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_ANON_KEY.includes("YOUR_");

  if (!ready()) {
    msg("authmsg", "Please configure Supabase URL and anon key in config.js.");
  }

  async function session() {
    if (!ready()) return;

    const { data, error } = await client.auth.getSession();

    if (error) {
      msg("authmsg", error.message);
      return;
    }

    user = data.session?.user || null;
    show();
  }

  function show() {
    $("auth").hidden = !!user;
    $("app").hidden = !user;
    $("signout").hidden = !user;

    if (user) {
      loadProfile();
      loadJobs();
      loadApps();
    }
  }

  // SIGN IN
  $("signin").onclick = async () => {
    if (!ready()) return;

    const { error } = await client.auth.signInWithPassword({
      email: $("email").value.trim(),
      password: $("password").value
    });

    if (error) {
      msg("authmsg", error.message);
    } else {
      msg("authmsg", "Signed in successfully.");
      await session();
    }
  };

  // SIGN UP
  $("signup").onclick = async () => {
    if (!ready()) return;

    const { error } = await client.auth.signUp({
      email: $("email").value.trim(),
      password: $("password").value
    });

    msg(
      "authmsg",
      error?.message ||
      "Account created. Check your email if confirmation is enabled."
    );

    if (!error) await session();
  };

  // SIGN OUT
  $("signout").onclick = async () => {
    const { error } = await client.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    user = null;
    show();
  };

  // LOAD PROFILE
  async function loadProfile() {
    const { data, error } = await client
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      msg("profilemsg", error.message);
      return;
    }

    if (!data) return;

    [
      "full_name",
      "country",
      "education",
      "experience_years",
      "skills",
      "linkedin_url",
      "website_url"
    ].forEach(key => {
      $(key).value = data[key] ?? "";
    });
  }

  // SAVE PROFILE AND CV
  $("saveprofile").onclick = async () => {
    if (!user) return;

    const profile = { id: user.id };

    [
      "full_name",
      "country",
      "education",
      "skills",
      "linkedin_url",
      "website_url"
    ].forEach(key => {
      profile[key] = $(key).value.trim();
    });

    profile.experience_years = Number(
      $("experience_years").value || 0
    );

    const { error } = await client
      .from("profiles")
      .upsert(profile);

    if (error) {
      msg("profilemsg", error.message);
      return;
    }

    const file = $("cv").files[0];

    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        msg("profilemsg", "CV exceeds 8 MB.");
        return;
      }

      const ext = file.name.toLowerCase().endsWith(".docx")
        ? "docx"
        : "pdf";

      const path = `${user.id}/cv-${Date.now()}.${ext}`;

      const upload = await client.storage
        .from("cv-private")
        .upload(path, file, { upsert: true });

      if (upload.error) {
        msg("profilemsg", upload.error.message);
        return;
      }

      const update = await client
        .from("profiles")
        .update({ cv_path: path })
        .eq("id", user.id);

      if (update.error) {
        msg("profilemsg", update.error.message);
        return;
      }
    }

    msg("profilemsg", "Profile saved successfully!");
  };

  // LOAD JOBS
  async function loadJobs() {
    if (!user) return;

    const search = $("q").value.trim();
    const country = $("countryfilter").value.trim();

    let query = client
      .from("jobs")
      .select("*")
      .order("posted_at", { ascending: false })
      .limit(100);

    if (search) {
      query = query.ilike("title", `%${search}%`);
    }

    if (country) {
      query = query.ilike("country", `%${country}%`);
    }

    const { data, error } = await query;

    if (error) {
      $("joblist").textContent = error.message;
      return;
    }

    jobs = data || [];
    renderJobs();
  }

  // SKILL MATCHING
  function matchScore(job) {
    const skills = ($("skills").value || "")
      .toLowerCase()
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    if (!skills.length) return 0;

    const text = `
      ${job.title || ""}
      ${job.description || ""}
      ${job.requirements || ""}
    `.toLowerCase();

    const matches = skills.filter(skill => text.includes(skill));

    return Math.round(matches.length / skills.length * 100);
  }

  // DISPLAY JOBS
  function renderJobs() {
    const box = $("joblist");
    box.replaceChildren();

    if (!jobs.length) {
      box.textContent =
        "No imported jobs yet. Configure a job-source API and run the scheduled sync.";
      return;
    }

    jobs.forEach(job => {
      const card = document.createElement("article");
      card.className = "job";

      const title = document.createElement("h3");
      title.textContent = job.title || "Biomedical Opportunity";

      const meta = document.createElement("div");
      meta.className = "meta";
      meta.textContent = [
        job.company,
        job.country,
        job.source,
        job.posted_at
          ? new Date(job.posted_at).toLocaleDateString()
          : ""
      ].filter(Boolean).join(" · ");

      const description = document.createElement("p");
      description.textContent = (
        job.description ||
        "Description unavailable from source."
      ).slice(0, 500);

      const score = document.createElement("span");
      score.className = "pill";
      score.textContent = `Skill overlap: ${matchScore(job)}%`;

      const link = document.createElement("a");
      link.href = job.apply_url || job.source_url || "#";
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "Original Job / Apply ↗";

      const apply = document.createElement("button");
      apply.className = "secondary";
      apply.textContent = "Record as Applied";
      apply.onclick = () => recordApply(job);

      card.append(
        title,
        meta,
        description,
        score,
        document.createElement("br"),
        link,
        document.createTextNode(" "),
        apply
      );

      box.append(card);
    });
  }

  // RECORD APPLICATION
  async function recordApply(job) {
    const { error } = await client
      .from("applications")
      .upsert(
        {
          user_id: user.id,
          job_id: job.id,
          status: "Applied",
          applied_at: new Date().toISOString()
        },
        { onConflict: "user_id,job_id" }
      );

    if (error) {
      alert(error.message);
    } else {
      loadApps();
    }
  }

  // LOAD APPLICATIONS
  async function loadApps() {
    const { data, error } = await client
      .from("applications")
      .select("id,status,applied_at,jobs(title,company,source_url)")
      .order("applied_at", { ascending: false });

    const box = $("applist");
    box.replaceChildren();

    if (error) {
      box.textContent = error.message;
      return;
    }

    if (!data?.length) {
      box.textContent = "No applications recorded yet.";
      return;
    }

    data.forEach(application => {
      const item = document.createElement("p");

      item.textContent = [
        application.jobs?.title || "Job",
        application.jobs?.company || "",
        application.status,
        application.applied_at
          ? new Date(application.applied_at).toLocaleDateString()
          : ""
      ].filter(Boolean).join(" — ");

      box.append(item);
    });
  }

  // SEARCH EVENTS
  $("refresh").onclick = loadJobs;

  $("q").addEventListener("keydown", event => {
    if (event.key === "Enter") loadJobs();
  });

  $("countryfilter").addEventListener("keydown", event => {
    if (event.key === "Enter") loadJobs();
  });

  // LINKEDIN SEARCH
  $("linkedinsearch").href =
    "https://www.linkedin.com/jobs/search/?keywords=biomedical%20engineer";

  // AUTH SESSION
  // Read the saved session once on page load. The auth listener must use
  // the session supplied by Supabase instead of calling getSession() again.
  if (ready()) {
    client.auth.onAuthStateChange((_event, currentSession) => {
      user = currentSession?.user || null;
      show();
    });

    session();
  }

})();
