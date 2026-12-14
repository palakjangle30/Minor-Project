import { CameraView, useCameraPermissions } from "expo-camera";
import * as DocumentPicker from "expo-document-picker";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import QRCode from "react-qr-code";

type TestRecord = {
  id: string;
  result: string;
  confidence: number;
  date: string;
  officer: string;
};
const officerProfile = {
  name: "Officer 102",
  id: "OFF-102",
  department: "Narcotics Control Unit",
};
const demoHistory: TestRecord[] = [
  {
    id: "DST-123456",
    result: "NEGATIVE",
    confidence: 94,
    date: "06 Sep 2026, 10:30 AM",
    officer: "OFF-102",
  },
  {
    id: "DST-123457",
    result: "INCONCLUSIVE",
    confidence: 87,
    date: "06 Sep 2026, 12:15 PM",
    officer: "OFF-102",
  },
];

export default function HomeScreen() {
  const [loggedIn, setLoggedIn] = useState(false);

const [currentScreen, setCurrentScreen] = useState<
  | "dashboard"
  | "createCase"
  | "myCases"
  | "newTest"
  | "history"
  | "analytics"
  | "scanTest"
  | "report"
  | "labStatus"
  | "admin"
  | "labDashboard"
  | "labSamples"
  | "examinationStatus"
  | "uploadLabReport"
>("dashboard");

 const [userRole, setUserRole] = useState<
  "officer" | "admin" | "labAssistant"
>("officer");
  const [testHistory, setTestHistory] = useState<TestRecord[]>(demoHistory);
  const [cases, setCases] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<TestRecord | null>(null);

  const handleLogout = () => {
    setLoggedIn(false);
    setUserRole("officer");
    setCurrentScreen("dashboard");
    setSelectedReport(null);

    if (typeof window !== "undefined") {
      window.history.replaceState({ screen: "login" }, "", "#login");
    }
  };

  const goToDashboard = () => {
    setCurrentScreen("dashboard");

    if (typeof window !== "undefined") {
      window.history.replaceState({ screen: "dashboard" }, "", "#dashboard");
    }
  };
  const updateSampleLabStatus = (
  caseId: string,
  sampleId: string,
  status: string
) => {
  setCases((prevCases) =>
    prevCases.map((caseItem) => {
      if (caseItem.id !== caseId) {
        return caseItem;
      }

      return {
        ...caseItem,
        samples: (caseItem.samples || []).map(
          (sample: any) => {
            if (sample.id !== sampleId) {
              return sample;
            }

            return {
              ...sample,
              labStatus: status,
            };
          }
        ),
      };
    })
  );
};
const uploadLabReport = (
  caseId: string,
  sampleId: string,
  file: any
) => {
  setCases((prevCases) =>
    prevCases.map((caseItem) => {
      if (caseItem.id !== caseId) {
        return caseItem;
      }

      return {
        ...caseItem,
        samples: (caseItem.samples || []).map((sample: any) => {
          if (sample.id !== sampleId) {
            return sample;
          }

          return {
            ...sample,
            labStatus: "Report Generated",
            labReport: {
              fileName: file.name,
              fileUri: file.uri,
              mimeType: file.mimeType || "application/pdf",
              size: file.size || null,
              uploadedAt: new Date().toISOString(),
            },
          };
        }),
      };
    })
  );
};
 if (!loggedIn) {
  return (
    <Login
      onLogin={(role) => {
        setLoggedIn(true);
        setUserRole(role);

        if (role === "admin") {
          setCurrentScreen("admin");
        } else if (role === "labAssistant") {
          setCurrentScreen("labDashboard");
        } else {
          setCurrentScreen("dashboard");
        }
      }}
    />
  );
}

  if (currentScreen === "admin" && userRole === "admin") {
    return <AdminDashboard testHistory={testHistory} onLogout={handleLogout} />;
  }
 if (currentScreen === "labDashboard" && userRole === "labAssistant") {
  return (
    <LabAssistantDashboard
      onLogout={handleLogout}
      onLabSamples={() => setCurrentScreen("labSamples")}
      onExaminationStatus={() =>
        setCurrentScreen("examinationStatus")
      }
      onUploadLabReport={() =>
        setCurrentScreen("uploadLabReport")
      }
    />
  );
}

if (currentScreen === "labSamples" && userRole === "labAssistant") {
  return (
    <LabSamples
      cases={cases}
      onBack={() => setCurrentScreen("labDashboard")}
    />
  );
}

if (
  currentScreen === "examinationStatus" &&
  userRole === "labAssistant"
) {
  return (
    <ExaminationStatus
      cases={cases}
      onBack={() => setCurrentScreen("labDashboard")}
      onUpdateStatus={updateSampleLabStatus}
    />
  );
}

if (
  currentScreen === "uploadLabReport" &&
  userRole === "labAssistant"
) {
  return (
    <UploadLabReport
      cases={cases}
      onBack={() => setCurrentScreen("labDashboard")}
      onUploadReport={uploadLabReport}
    />
  );
}

if (currentScreen === "myCases") {
  return (
    <OfficerCases
      cases={cases}
      onPrevious={goToDashboard}
      officerId={officerProfile.id}
    />
  );
}
if (currentScreen === "history") {
  return (
    <TestHistory
      testHistory={testHistory}
      onPrevious={goToDashboard}
    />
  );
}

  if (currentScreen === "createCase") {
    return (<CreateCase
  onPrevious={goToDashboard}
  officer={officerProfile}
  onCaseCreated={(newCase) => {
    setCases((prev) => [...prev, newCase]);
  }}
/>
    );
  }

if (currentScreen === "newTest") {
  return (
    <NewDrugTest
      onPrevious={goToDashboard}
      cases={cases}
      officer={officerProfile}
    />
  );
}

if (currentScreen === "analytics") {
  return (
    <Analytics
      onPrevious={goToDashboard}
      cases={cases}
      testHistory={testHistory}
    />
  );
}



  if (currentScreen === "scanTest") {
    return (
      <ScanTest
        testHistory={testHistory}
        onPrevious={goToDashboard}
        onReport={(test) => {
          setSelectedReport(test);
          setCurrentScreen("report");
        }}
      />
    );
  }

  if (currentScreen === "report" && selectedReport) {
    return (
      <TestReport
        test={selectedReport}
        onPrevious={() => setCurrentScreen("scanTest")}
      />
    );
  }
  if (currentScreen === "labStatus") {
  return (
   <LabStatus
  onPrevious={goToDashboard}
/>
  );
}
  return (
    <Dashboard
      onLogout={handleLogout}
      onCreateCase={() => {
        window.history.pushState({ screen: "createCase" }, "", "#create-case");
        setCurrentScreen("createCase");
      }}
      onMyCases={() => {
  window.history.pushState(
    { screen: "myCases" },
    "",
    "#my-cases"
  );
  setCurrentScreen("myCases");
}}
      onNewTest={() => {
        window.history.pushState({ screen: "newTest" }, "", "#new-test");
        setCurrentScreen("newTest");
      }}
      onHistory={() => {
        window.history.pushState({ screen: "history" }, "", "#history");
        setCurrentScreen("history");
      }}
      onAnalytics={() => {
        window.history.pushState({ screen: "analytics" }, "", "#analytics");
        setCurrentScreen("analytics");
      }}
     onScanTest={() => {
  window.history.pushState({ screen: "scanTest" }, "", "#scan-test");
  setCurrentScreen("scanTest");
}}
onLabStatus={() => {
  window.history.pushState({ screen: "labStatus" }, "", "#lab-status");
  setCurrentScreen("labStatus");
}}
testHistory={testHistory}
    />
  );
}
function OfficerCases({
  cases,
  onPrevious,
  officerId,
}: {
  cases: any[];
  onPrevious: () => void;
  officerId: string;
}) {
  // Only show cases created by this officer
  const myCases = cases.filter(
    (item) => item.officerId === officerId || item.officer === officerId
  );

  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity
        style={styles.previousButton}
        onPress={onPrevious}
      >
        <Text style={styles.previousButtonText}>
          ← Previous
        </Text>
      </TouchableOpacity>

      <Text style={styles.historyHeading}>
        My Cases
      </Text>

      <Text style={styles.historyDescription}>
        Cases created by Officer {officerId}
      </Text>

      <View style={styles.historyCountCard}>
        <Text style={styles.historyCountNumber}>
          {myCases.length}
        </Text>

        <Text style={styles.historyCountText}>
          My Cases
        </Text>
      </View>

      {myCases.length === 0 ? (
        <View style={styles.adminCard}>
          <Text style={styles.emptyCaseText}>
            No cases created yet.
          </Text>

          <Text
            style={{
              textAlign: "center",
              color: "#667085",
              marginTop: 6,
            }}
          >
            Create a new case to see it here.
          </Text>
        </View>
      ) : (
        myCases.map((item, index) => (
          <View
            key={`${item.id}-${index}`}
            style={styles.adminCaseCard}
          >
            <View style={styles.adminCaseHeader}>
              <Text style={styles.adminCaseId}>
                {item.id}
              </Text>

              <Text
                style={
                  item.status === "Active"
                    ? styles.caseActiveStatus
                    : styles.caseClosedStatus
                }
              >
                ● {item.status || "Active"}
              </Text>
            </View>

            <Text style={styles.adminCaseNumber}>
              {item.caseNumber || "Case Number Not Available"}
            </Text>

            <Text style={styles.adminCaseDetails}>
              {item.caseType || "Drug Seizure"}
            </Text>

            <Text style={styles.adminCaseDetails}>
              📍 {item.location || "Location not available"}
            </Text>

            <Text style={styles.adminCaseDetails}>
              📅 {item.date || "Date not available"}
            </Text>

            <Text style={styles.adminCaseDetails}>
              📦 {item.packages?.length || 0} Packages
            </Text>

            <Text style={styles.adminCaseDetails}>
              🧪 {item.samples?.length || 0} Samples
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}
/* =====================================================
   LOGIN
===================================================== */

function Login({
  onLogin,
}: {
  onLogin: (role: "officer" | "admin" | "labAssistant") => void;
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>DrugSure</Text>

      <Text style={styles.tagline}>
        Digital Companion for Field Drug Testing
      </Text>

      <View style={styles.card}>
        <Text style={styles.title}>Welcome Back</Text>

        <Text style={styles.subtitle}>Sign in to continue to your account</Text>

        <Text style={styles.label}>Officer ID</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your Officer ID"
          placeholderTextColor="#98A2B3"
        />

        <Text style={styles.label}>Password</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your password"
          placeholderTextColor="#98A2B3"
          secureTextEntry
        />

        <Text style={styles.forgot}>Forgot Password?</Text>

        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => onLogin("officer")}
        >
          <Text style={styles.loginText}>Login as Officer</Text>
        </TouchableOpacity>

      <TouchableOpacity
  style={styles.adminLoginButton}
  onPress={() => onLogin("admin")}
>
          <Text style={styles.adminLoginText}>Login as Admin</Text>
        </TouchableOpacity>
        <TouchableOpacity
  style={styles.adminLoginButton}
  onPress={() => onLogin("labAssistant")}
>
  <Text style={styles.adminLoginText}>
    Login as Lab Assistant
  </Text>
</TouchableOpacity>

        <Text style={styles.security}>
          🔒 Secure access for authorized personnel
        </Text>
      </View>
    </View>
  );
}
const adminKits = [
  {
    id: "KIT-017",
    type: "Standard Narcotic Drug Detection Kit",
    batchNo: "NDK-2024-03",
    serialNo: "SN-017458",
    expiryDate: "20 Sep 2026",
    status: "Expired",
  },
  {
    id: "KIT-023",
    type: "Precursor Chemical Detection Kit",
    batchNo: "PCD-2025-08",
    serialNo: "SN-023781",
    expiryDate: "07 Oct 2026",
    status: "Expiring Soon",
  },
  {
    id: "KIT-031",
    type: "Ketamine Detection Kit",
    batchNo: "KDK-2026-01",
    serialNo: "SN-031925",
    expiryDate: "18 Jan 2027",
    status: "Valid",
  },
];
/* =====================================================
   DASHBOARD
===================================================== */

function Dashboard({
  onLogout,
  onCreateCase,
  onMyCases,
  onNewTest,
  onHistory,
  onAnalytics,
  onScanTest,
  onLabStatus,
  testHistory,
}: {
  onLogout: () => void;
  onCreateCase: () => void;
  onMyCases: () => void;
  onNewTest: () => void;
  onHistory: () => void;
  onAnalytics: () => void;
  onScanTest: () => void;
  onLabStatus: () => void;
  testHistory: TestRecord[];
}) {
  return (
    <ScrollView style={styles.dashboard} contentContainerStyle={styles.content}>
      <View style={styles.dashboardHeader}>
        <View>
          <Text style={styles.smallText}>Good morning 👋</Text>

          <Text style={styles.dashboardTitle}>Officer Dashboard</Text>
        </View>

        <TouchableOpacity onPress={onLogout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.profileCard}>
        <View>
          <Text style={styles.profileName}>Officer</Text>

          <Text style={styles.profileId}>ID: {officerProfile.id}</Text>
        </View>

        <Text style={styles.status}>● Active</Text>
      </View>

     <TouchableOpacity
  style={styles.createCaseButton}
  onPress={onCreateCase}
>
  <Text style={styles.createCaseIcon}>📁</Text>

  <View>
    <Text style={styles.createCaseTitle}>
      Create New Case
    </Text>

    <Text style={styles.createCaseSubtitle}>
      Register case, packages and samples
    </Text>
  </View>
</TouchableOpacity>

<TouchableOpacity
  style={styles.quickAction}
  onPress={onMyCases}
>
  <Text style={styles.quickActionIcon}>📁</Text>

  <View>
    <Text style={styles.quickActionTitle}>
      My Cases
    </Text>

    <Text style={styles.quickActionSubtitle}>
      View cases created by you
    </Text>
  </View>
</TouchableOpacity>

      <TouchableOpacity style={styles.newTestButton} onPress={onNewTest}>
        <Text style={styles.plus}>＋</Text>

        <View>
          <Text style={styles.newTestTitle}>Start New Drug Test</Text>

          <Text style={styles.newTestSubtitle}>
            Capture and analyse field test
          </Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity style={styles.quickAction} onPress={onScanTest}>
        <Text style={styles.quickActionIcon}>📷</Text>

        <View>
          <Text style={styles.quickActionTitle}>Scan Test</Text>
          <Text style={styles.quickActionSubtitle}>
            Scan QR to view test report
          </Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity style={styles.quickAction} onPress={onLabStatus}>
  <Text style={styles.quickActionIcon}>🧪</Text>

  <View>
    <Text style={styles.quickActionTitle}>Lab Status</Text>
    <Text style={styles.quickActionSubtitle}>
      Track samples sent to laboratory
    </Text>
  </View>
</TouchableOpacity>
      <Text style={styles.sectionTitle}>Today's Overview</Text>

      <View style={styles.statsRow}>
        <Stat number="12" label="Total Tests" />

        <Stat number="8" label="Negative" />

        <Stat number="3" label="Positive" />
      </View>

      <View style={styles.statCardFull}>
        <Text style={styles.inconclusiveNumber}>1</Text>

        <Text style={styles.statLabel}>Inconclusive Tests</Text>
      </View>

      <Text style={styles.sectionTitle}>Quick Actions</Text>

      <View style={styles.actions}>
        <Action
          icon="📋"
          title="Test History"
          text="View previous tests"
          onPress={onHistory}
        />

        <Action
          icon="📊"
          title="Analytics"
          text="View test statistics"
          onPress={onAnalytics}
        />
      </View>

      <Text style={styles.sectionTitle}>Recent Tests</Text>

      {testHistory.map((test) => (
        <View style={styles.testCard} key={test.id}>
          <View style={styles.testInfo}>
            <Text style={styles.testId}>Test #{test.id}</Text>

            <Text style={styles.testTime}>{test.date}</Text>

            <Text style={styles.testTime}>Confidence: {test.confidence}%</Text>
          </View>

          <Text
            style={
              test.result === "NEGATIVE"
                ? styles.negative
                : test.result === "POSITIVE"
                  ? styles.positive
                  : styles.inconclusive
            }
          >
            {test.result}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}
function LabAssistantDashboard({
  onLogout,
  onLabSamples,
  onExaminationStatus,
  onUploadLabReport,
}: {
  onLogout: () => void;
  onLabSamples: () => void;
  onExaminationStatus: () => void;
  onUploadLabReport: () => void;
}) {
  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      {/* HEADER */}
      <View style={styles.dashboardHeader}>
        <View>
          <Text style={styles.smallText}>Laboratory</Text>

          <Text style={styles.dashboardTitle}>
            Lab Assistant Dashboard
          </Text>
        </View>

        <TouchableOpacity onPress={onLogout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.historyDescription}>
        Manage laboratory samples, examinations and reports.
      </Text>

      {/* LAB TEST SAMPLES */}
      <TouchableOpacity
        style={styles.quickAction}
        onPress={onLabSamples}
      >
        <Text style={styles.quickActionIcon}>🧪</Text>

        <View>
          <Text style={styles.quickActionTitle}>
            Lab Test Samples
          </Text>

          <Text style={styles.quickActionSubtitle}>
            View samples received from officers
          </Text>
        </View>
      </TouchableOpacity>

      {/* EXAMINATION STATUS */}
      <TouchableOpacity
        style={styles.quickAction}
        onPress={onExaminationStatus}
      >
        <Text style={styles.quickActionIcon}>🔬</Text>

        <View>
          <Text style={styles.quickActionTitle}>
            Examination Status
          </Text>

          <Text style={styles.quickActionSubtitle}>
            Update laboratory examination status
          </Text>
        </View>
      </TouchableOpacity>

      {/* UPLOAD LAB REPORT */}
      <TouchableOpacity
        style={styles.quickAction}
        onPress={onUploadLabReport}
      >
        <Text style={styles.quickActionIcon}>📄</Text>

        <View>
          <Text style={styles.quickActionTitle}>
            Upload Lab Report
          </Text>

          <Text style={styles.quickActionSubtitle}>
            Attach final laboratory report PDF
          </Text>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );
}
function ExaminationStatus({
  cases,
  onBack,
  onUpdateStatus,
}: {
  cases: any[];
  onBack: () => void;
  onUpdateStatus: (
    caseId: string,
    sampleId: string,
    status: string
  ) => void;
}) {
  const [selectedSample, setSelectedSample] = useState<any>(null);
  const [showSamples, setShowSamples] = useState(false);

  const allSamples = cases.flatMap((caseItem: any) =>
    (caseItem.samples || []).map((sample: any) => ({
      ...sample,
      caseId: caseItem.id,
      caseNumber: caseItem.caseNumber,
    }))
  );

  const updateStatus = (status: string) => {
    if (!selectedSample) return;

    onUpdateStatus(
      selectedSample.caseId,
      selectedSample.id,
      status
    );

    setSelectedSample({
      ...selectedSample,
      labStatus: status,
    });

    Alert.alert(
      "Status Updated",
      `Sample ${selectedSample.id} is now "${status}".`
    );
  };

  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      {/* BACK */}
      <TouchableOpacity
        style={styles.previousButton}
        onPress={onBack}
      >
        <Text style={styles.previousButtonText}>
          ← Back
        </Text>
      </TouchableOpacity>

      <Text style={styles.historyHeading}>
        Examination Status
      </Text>

      <Text style={styles.historyDescription}>
        Update the laboratory examination status of received samples.
      </Text>

      {/* SAMPLE SELECTION */}
      <Text style={styles.inputLabel}>
        Select Sample
      </Text>

      <TouchableOpacity
        style={styles.input}
        onPress={() => setShowSamples(!showSamples)}
      >
        <Text>
          {selectedSample
            ? `${selectedSample.id} - ${selectedSample.description || "Sample"}`
            : "Select a sample"}
        </Text>
      </TouchableOpacity>

      {showSamples && (
        <View style={styles.dropdown}>
          {allSamples.length === 0 ? (
            <Text style={styles.dropdownItem}>
              No samples available.
            </Text>
          ) : (
            allSamples.map((sample: any) => (
              <TouchableOpacity
                key={`${sample.caseId}-${sample.id}`}
                style={styles.dropdownItemContainer}
                onPress={() => {
                  setSelectedSample(sample);
                  setShowSamples(false);
                }}
              >
                <Text style={styles.dropdownItem}>
                  {sample.id}
                </Text>

                <Text style={styles.dropdownSubItem}>
                  Case: {sample.caseId}
                </Text>

                <Text style={styles.dropdownSubItem}>
                  Current Status: {sample.labStatus || "Not Sent"}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      )}

      {/* SELECTED SAMPLE DETAILS */}
      {selectedSample && (
        <View style={styles.adminCard}>
          <Text style={styles.historySectionTitle}>
            Sample Details
          </Text>

          <View style={styles.historyRow}>
            <Text style={styles.historyLabel}>
              Sample ID
            </Text>

            <Text style={styles.historyValue}>
              {selectedSample.id}
            </Text>
          </View>

          <View style={styles.historyRow}>
            <Text style={styles.historyLabel}>
              Case ID
            </Text>

            <Text style={styles.historyValue}>
              {selectedSample.caseId}
            </Text>
          </View>

          <View style={styles.historyRow}>
            <Text style={styles.historyLabel}>
              Package ID
            </Text>

            <Text style={styles.historyValue}>
              {selectedSample.packageId || "N/A"}
            </Text>
          </View>

          <View style={styles.historyRow}>
            <Text style={styles.historyLabel}>
              Current Status
            </Text>

            <Text style={styles.historyValue}>
              {selectedSample.labStatus || "Not Sent"}
            </Text>
          </View>
        </View>
      )}

      {/* STATUS BUTTONS */}
      {selectedSample && (
        <View style={styles.adminCard}>
          <Text style={styles.historySectionTitle}>
            Update Examination Status
          </Text>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() =>
              updateStatus("Received by Lab")
            }
          >
            <Text style={styles.quickActionIcon}>
              📥
            </Text>

            <View>
              <Text style={styles.quickActionTitle}>
                Received by Lab
              </Text>

              <Text style={styles.quickActionSubtitle}>
                Mark sample as received
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() =>
              updateStatus("Under Examination")
            }
          >
            <Text style={styles.quickActionIcon}>
              🔬
            </Text>

            <View>
              <Text style={styles.quickActionTitle}>
                Under Examination
              </Text>

              <Text style={styles.quickActionSubtitle}>
                Examination is currently in progress
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() =>
              updateStatus("Report Generated")
            }
          >
            <Text style={styles.quickActionIcon}>
              📄
            </Text>

            <View>
              <Text style={styles.quickActionTitle}>
                Report Generated
              </Text>

              <Text style={styles.quickActionSubtitle}>
                Laboratory examination completed
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() =>
              updateStatus("Rejected")
            }
          >
            <Text style={styles.quickActionIcon}>
              ❌
            </Text>

            <View>
              <Text style={styles.quickActionTitle}>
                Rejected
              </Text>

              <Text style={styles.quickActionSubtitle}>
                Mark sample as rejected
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}
function LabSamples({
  cases,
  onBack,
}: {
  cases: any[];
  onBack: () => void;
}) {
  const allSamples = cases.flatMap((caseItem) =>
    (caseItem.samples || []).map((sample: any) => ({
      ...sample,
      caseId: caseItem.id,
      caseNumber: caseItem.caseNumber,
    }))
  );

  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity
        onPress={onBack}
        style={{ alignSelf: "flex-start", marginBottom: 15 }}
      >
        <Text style={styles.logout}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.historyHeading}>
        Lab Test Samples
      </Text>

      <Text style={styles.historyDescription}>
        Samples available for laboratory processing
      </Text>

      <View style={styles.historyCountCard}>
        <Text style={styles.historyCountNumber}>
          {allSamples.length}
        </Text>

        <Text style={styles.historyCountText}>
          Total Samples
        </Text>
      </View>

      {allSamples.length === 0 ? (
        <View style={styles.adminCard}>
          <Text style={styles.emptyCaseText}>
            No samples available.
          </Text>

          <Text
            style={{
              textAlign: "center",
              color: "#667085",
              marginTop: 6,
            }}
          >
            Samples created by officers will appear here.
          </Text>
        </View>
      ) : (
        allSamples.map((sample: any, index: number) => (
          <View
            key={`${sample.id}-${index}`}
            style={styles.adminCaseCard}
          >
            <Text style={styles.adminCaseId}>
              {sample.id}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Case ID: {sample.caseId}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Case Number: {sample.caseNumber || "Not Available"}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Package ID: {sample.packageId || "Not Available"}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Description: {sample.description || "Not Available"}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Weight: {sample.weight || "Not Available"}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Lab Status: {sample.labStatus || "Not Sent"}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}
function UploadLabReport({
  cases,
  onBack,
  onUploadReport,
}: {
  cases: any[];
  onBack: () => void;
  onUploadReport: (
    caseId: string,
    sampleId: string,
    file: any
  ) => void;
}) {
  const [selectedSample, setSelectedSample] = useState<any>(null);
  const [showSamples, setShowSamples] = useState(false);
  const [attachedFile, setAttachedFile] = useState<any>(null);

  const allSamples = cases.flatMap((caseItem: any) =>
    (caseItem.samples || []).map((sample: any) => ({
      ...sample,
      caseId: caseItem.id,
      caseNumber: caseItem.caseNumber,
    }))
  );

  const attachFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets?.length) {
        setAttachedFile(result.assets[0]);
      }
    } catch (error) {
      Alert.alert(
        "Error",
        "Unable to attach lab report."
      );
    }
  };

  const saveReport = () => {
    if (!selectedSample) {
      Alert.alert(
        "Select Sample",
        "Please select a sample."
      );
      return;
    }

    if (!attachedFile) {
      Alert.alert(
        "Attach Report",
        "Please attach the PDF report."
      );
      return;
    }

    onUploadReport(
      selectedSample.caseId,
      selectedSample.id,
      attachedFile
    );

    Alert.alert(
      "Success",
      "Lab report uploaded successfully.",
      [
        {
          text: "OK",
          onPress: onBack,
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      {/* BACK */}
      <TouchableOpacity
        style={styles.previousButton}
        onPress={onBack}
      >
        <Text style={styles.previousButtonText}>
          ← Back
        </Text>
      </TouchableOpacity>

      {/* HEADER */}
      <Text style={styles.historyHeading}>
        Upload Lab Report
      </Text>

      <Text style={styles.historyDescription}>
        Attach the final laboratory report for a sample.
      </Text>

      {/* SAMPLE SELECTION */}
      <Text style={styles.inputLabel}>
        Select Sample
      </Text>

      <TouchableOpacity
        style={styles.input}
        onPress={() => setShowSamples(!showSamples)}
      >
        <Text>
          {selectedSample
            ? selectedSample.id
            : "Select Sample"}
        </Text>
      </TouchableOpacity>

      {showSamples && (
        <View style={styles.dropdown}>
          {allSamples.length === 0 ? (
            <Text style={styles.dropdownItem}>
              No samples available.
            </Text>
          ) : (
            allSamples.map((sample: any) => (
              <TouchableOpacity
                key={`${sample.caseId}-${sample.id}`}
                style={styles.dropdownItemContainer}
                onPress={() => {
                  setSelectedSample(sample);
                  setShowSamples(false);
                }}
              >
                <Text style={styles.dropdownItem}>
                  {sample.id}
                </Text>

                <Text style={styles.dropdownSubItem}>
                  Case: {sample.caseId}
                </Text>

                <Text style={styles.dropdownSubItem}>
                  Status: {sample.labStatus || "Not Sent"}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      )}

      {/* SELECTED SAMPLE */}
      {selectedSample && (
        <View style={styles.adminCard}>
          <Text style={styles.historySectionTitle}>
            Selected Sample
          </Text>

          <View style={styles.historyRow}>
            <Text style={styles.historyLabel}>
              Sample ID
            </Text>

            <Text style={styles.historyValue}>
              {selectedSample.id}
            </Text>
          </View>

          <View style={styles.historyRow}>
            <Text style={styles.historyLabel}>
              Case ID
            </Text>

            <Text style={styles.historyValue}>
              {selectedSample.caseId}
            </Text>
          </View>

          <View style={styles.historyRow}>
            <Text style={styles.historyLabel}>
              Package ID
            </Text>

            <Text style={styles.historyValue}>
              {selectedSample.packageId || "N/A"}
            </Text>
          </View>

          <View style={styles.historyRow}>
            <Text style={styles.historyLabel}>
              Current Status
            </Text>

            <Text style={styles.historyValue}>
              {selectedSample.labStatus || "Not Sent"}
            </Text>
          </View>
        </View>
      )}

      {/* ATTACH REPORT */}
      <View style={styles.adminCard}>
        <Text style={styles.historySectionTitle}>
          Laboratory Report
        </Text>

        <Text style={styles.historyDescription}>
          Attach the final laboratory report PDF.
        </Text>

        <TouchableOpacity
          style={styles.createCaseButton}
          onPress={attachFile}
        >
          <Text style={styles.createCaseIcon}>
            📎
          </Text>

          <View>
            <Text style={styles.createCaseTitle}>
              Attach Lab Report
            </Text>

            <Text style={styles.createCaseSubtitle}>
              Select PDF from device
            </Text>
          </View>
        </TouchableOpacity>

        {/* ATTACHED FILE */}
        {attachedFile && (
          <View style={styles.adminCard}>
            <Text style={styles.historySectionTitle}>
              Attached File
            </Text>

            <Text style={styles.historyValue}>
              📄 {attachedFile.name}
            </Text>

            <TouchableOpacity
              style={styles.previousButton}
              onPress={() => setAttachedFile(null)}
            >
              <Text style={styles.previousButtonText}>
                Remove File
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* UPLOAD */}
      <TouchableOpacity
        style={styles.createCaseButton}
        onPress={saveReport}
      >
        <Text style={styles.createCaseIcon}>
          ✅
        </Text>

        <View>
          <Text style={styles.createCaseTitle}>
            Upload Report
          </Text>

          <Text style={styles.createCaseSubtitle}>
            Save laboratory report
          </Text>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );
}

/* =====================================================
   LAB STATUS
===================================================== */

function LabStatus({
  onPrevious,
}: {
  onPrevious: () => void;
}) {
  const labRecords = [
    {
      sampleId: "CASE-723456-SMP-001",
      caseId: "CASE-723456",
      packageId: "CASE-723456-PKG-001",
      laboratoryName: "Central Drug Testing Laboratory, Bhopal",
      dispatchDate: "20 Sep 2026",
      labReceiptDate: "21 Sep 2026",
      labStatus: "Report Generated",
      receivedByLab: true,
      underExamination: true,
      reportGenerated: true,
      rejected: false,
      labReportNumber: "CDTL-BPL-2026-00981",
      reportDate: "24 Sep 2026",
      finalLaboratoryResult: "Positive for controlled substance",
      reportFile: "Lab_Report_00981.pdf",
    },

    {
      sampleId: "CASE-723456-SMP-002",
      caseId: "CASE-723456",
      packageId: "CASE-723456-PKG-002",
      laboratoryName: "Central Drug Testing Laboratory, Bhopal",
      dispatchDate: "22 Sep 2026",
      labReceiptDate: "23 Sep 2026",
      labStatus: "Under Examination",
      receivedByLab: true,
      underExamination: true,
      reportGenerated: false,
      rejected: false,
      labReportNumber: "Pending",
      reportDate: "Pending",
      finalLaboratoryResult: "Pending",
      reportFile: null,
    },

    {
      sampleId: "CASE-723456-SMP-003",
      caseId: "CASE-723456",
      packageId: "CASE-723456-PKG-003",
      laboratoryName: "Central Drug Testing Laboratory, Bhopal",
      dispatchDate: "Not Dispatched",
      labReceiptDate: "Pending",
      labStatus: "Not Sent",
      receivedByLab: false,
      underExamination: false,
      reportGenerated: false,
      rejected: false,
      labReportNumber: "Not Generated",
      reportDate: "Not Available",
      finalLaboratoryResult: "Pending",
      reportFile: null,
    },
  ];

  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
   <View style={styles.dashboardHeader}>
  <TouchableOpacity onPress={onPrevious}>
    <Text style={styles.logout}>← Back</Text>
  </TouchableOpacity>

  <View style={{ marginTop: 10 }}>
    <Text style={styles.smallText}>
      Laboratory Tracking
    </Text>

    <Text style={styles.dashboardTitle}>
      Lab Status
    </Text>
  </View>
</View>

      {/* INTRO */}

      <View style={styles.profileCard}>
        <View>
          <Text style={styles.profileName}>
            Laboratory Samples
          </Text>

          <Text style={styles.profileId}>
            Track dispatch, examination and reports
          </Text>
        </View>

        <Text style={styles.status}>
          ● Demo Data
        </Text>
      </View>

      {/* LAB RECORDS */}

      {labRecords.map((record, index) => (
        <View
          style={styles.labStatusCard}
          key={record.sampleId || index}
        >
          <Text style={styles.labStatusTitle}>
            Lab Status Details
          </Text>

          <View style={styles.labStatusDivider} />

          <LabDetail
            label="Sample ID"
            value={record.sampleId}
          />

          <LabDetail
            label="Case ID"
            value={record.caseId}
          />

          <LabDetail
            label="Package ID"
            value={record.packageId}
          />

          <LabDetail
            label="Laboratory Name"
            value={record.laboratoryName}
          />

          <LabDetail
            label="Dispatch Date"
            value={record.dispatchDate}
          />

          <LabDetail
            label="Lab Receipt Date"
            value={record.labReceiptDate}
          />

          <View style={styles.labStatusRow}>
            <Text style={styles.labDetailLabel}>
              Lab Status
            </Text>

            <Text
              style={[
                styles.labStatusValue,
                record.labStatus === "Rejected"
                  ? styles.labRejected
                  : record.labStatus === "Report Generated"
                    ? styles.labCompleted
                    : styles.labPending,
              ]}
            >
              {record.labStatus}
            </Text>
          </View>

          {/* LAB PROGRESS */}

          <View style={styles.labChecklist}>
            <Text style={styles.labChecklistTitle}>
              Laboratory Progress
            </Text>

            <LabCheck
              label="Received by Lab"
              completed={record.receivedByLab}
            />

            <LabCheck
              label="Under Examination"
              completed={record.underExamination}
            />

            <LabCheck
              label="Report Generated"
              completed={record.reportGenerated}
            />

            <LabCheck
              label="Rejected"
              completed={record.rejected}
              rejected
            />
          </View>

          {/* LAB REPORT */}

          <Text style={styles.labSectionHeading}>
            Laboratory Report
          </Text>

          <LabDetail
            label="Lab Report Number"
            value={record.labReportNumber}
          />

          <LabDetail
            label="Report Date"
            value={record.reportDate}
          />

          <LabDetail
            label="Final Laboratory Result"
            value={record.finalLaboratoryResult}
          />

          <LabDetail
            label="Report File"
            value={
              record.reportFile
                ? record.reportFile
                : "Not Available"
            }
          />

          {record.reportFile && (
            <TouchableOpacity
              style={styles.labReportButton}
              onPress={() => {
                Alert.alert(
                  "Lab Report",
                  `Report: ${record.reportFile}`
                );
              }}
            >
              <Text style={styles.labReportButtonText}>
                📄 View Lab Report
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
    </ScrollView>
  );
}
function LabDetail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View style={styles.labDetailRow}>
      <Text style={styles.labDetailLabel}>
        {label}
      </Text>

      <Text style={styles.labDetailValue}>
        {value}
      </Text>
    </View>
  );
}

function LabCheck({
  label,
  completed,
  rejected = false,
}: {
  label: string;
  completed: boolean;
  rejected?: boolean;
}) {
  return (
    <View style={styles.labCheckRow}>
      <Text style={styles.labCheckIcon}>
        {completed
          ? rejected
            ? "✕"
            : "✓"
          : "○"}
      </Text>

      <Text style={styles.labCheckText}>
        {label}
      </Text>
    </View>
  );
}
function Stat({ number, label }: { number: string; label: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statNumber}>{number}</Text>

      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Action({
  icon,
  title,
  text,
  onPress,
}: {
  icon: string;
  title: string;
  text: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.actionCard} onPress={onPress}>
      <Text style={styles.actionIcon}>{icon}</Text>

      <Text style={styles.actionTitle}>{title}</Text>

      <Text style={styles.actionText}>{text}</Text>
    </TouchableOpacity>
  );
}

/* =====================================================
   ADMIN DASHBOARD
===================================================== */

function AdminDashboard({
  testHistory,
  onLogout,
}: {
  testHistory: TestRecord[];
  onLogout: () => void;
}) {
  const totalTests = 248;
  const positive = 42;
  const negative = 181;
  const inconclusive = 25;
  const totalOfficers = 36;

  const positivePercent = Math.round((positive / totalTests) * 100);

  const negativePercent = Math.round((negative / totalTests) * 100);

  const inconclusivePercent = Math.round((inconclusive / totalTests) * 100);

const [adminScreen, setAdminScreen] = useState<
  | "dashboard"
  | "cases"
  | "caseDetails"
  | "finalReport"
  | "scan"
  | "report"
>("dashboard");

  const [selectedAdminCase, setSelectedAdminCase] = useState<any>(null);
  const [adminSelectedReport, setAdminSelectedReport] =
    useState<TestRecord | null>(null);

  const adminTests = [
    {
      id: "DST-123458",
      officer: "OFF-102",
      result: "POSITIVE",
      location: "Indore",
      date: "06 Sep 2026, 02:10 PM",
    },
    {
      id: "DST-123457",
      officer: "OFF-108",
      result: "INCONCLUSIVE",
      location: "Bhopal",
      date: "06 Sep 2026, 12:15 PM",
    },
    {
      id: "DST-123456",
      officer: "OFF-102",
      result: "NEGATIVE",
      location: "Indore",
      date: "06 Sep 2026, 10:30 AM",
    },
  ];
  // -----------------------------------------
  // ADMIN CASE DATA
  // -----------------------------------------
  const adminCases = [
    {
      id: "CASE-100001",
      caseNumber: "FIR-2026-001",
      caseType: "Drug Seizure",
      description: "Drug seizure during vehicle checking",
      location: "Indore, Madhya Pradesh",
      date: "25 Sep 2026",
      officer: "OFF-102",
      officerName: "Field Officer 102",
      status: "Active",

      packages: [
        {
          id: "PKG-001",
          type: "Sealed Packet",
          quantity: "2 packets",
          weight: "250 g",
          sealNumber: "SL-45821",
        },
        {
          id: "PKG-002",
          type: "Plastic Bag",
          quantity: "1 bag",
          weight: "500 g",
          sealNumber: "SL-45822",
        },
      ],

      samples: [
        {
          id: "SMP-001",
          packageId: "PKG-001",
          status: "Tested",
        },
        {
          id: "SMP-002",
          packageId: "PKG-001",
          status: "Pending",
        },
      ],

      tests: [
        {
          id: "DST-123458",
          result: "POSITIVE",
          confidence: 94,
          date: "25 Sep 2026, 02:10 PM",
        },
      ],

      custody: [
        {
          action: "Evidence Seized",
          date: "25 Sep 2026, 10:30 AM",
          officer: "OFF-102",
        },
        {
          action: "Case Registered",
          date: "25 Sep 2026, 10:45 AM",
          officer: "OFF-102",
        },
        {
          action: "Sample Collected",
          date: "25 Sep 2026, 11:15 AM",
          officer: "OFF-102",
        },
        {
          action: "Field Test Performed",
          date: "25 Sep 2026, 02:10 PM",
          officer: "OFF-102",
        },
      ],
    },

    {
      id: "CASE-100002",
      caseNumber: "FIR-2026-002",
      caseType: "Search & Seizure",
      description: "Suspected narcotic substance recovered",
      location: "Bhopal, Madhya Pradesh",
      date: "24 Sep 2026",
      officer: "OFF-108",
      officerName: "Field Officer 108",
      status: "Active",

      packages: [
        {
          id: "PKG-003",
          type: "Plastic Bag",
          quantity: "1 bag",
          weight: "300 g",
          sealNumber: "SL-45823",
        },
      ],

      samples: [
        {
          id: "SMP-003",
          packageId: "PKG-003",
          status: "Pending",
        },
      ],

      tests: [],

      custody: [
        {
          action: "Evidence Seized",
          date: "24 Sep 2026, 09:20 AM",
          officer: "OFF-108",
        },
        {
          action: "Case Registered",
          date: "24 Sep 2026, 09:45 AM",
          officer: "OFF-108",
        },
      ],
    },

    {
      id: "CASE-100003",
      caseNumber: "FIR-2026-003",
      caseType: "Parcel/Courier Check",
      description: "Suspicious parcel under examination",
      location: "Indore, Madhya Pradesh",
      date: "23 Sep 2026",
      officer: "OFF-115",
      officerName: "Field Officer 115",
      status: "Closed",

      packages: [
        {
          id: "PKG-004",
          type: "Parcel",
          quantity: "1",
          weight: "150 g",
          sealNumber: "SL-45824",
        },
      ],

      samples: [
        {
          id: "SMP-004",
          packageId: "PKG-004",
          status: "Tested",
        },
      ],

      tests: [
        {
          id: "DST-123457",
          result: "NEGATIVE",
          confidence: 91,
          date: "23 Sep 2026, 01:20 PM",
        },
      ],

      custody: [
        {
          action: "Evidence Seized",
          date: "23 Sep 2026, 10:00 AM",
          officer: "OFF-115",
        },
        {
          action: "Sample Collected",
          date: "23 Sep 2026, 10:30 AM",
          officer: "OFF-115",
        },
        {
          action: "Field Test Performed",
          date: "23 Sep 2026, 01:20 PM",
          officer: "OFF-115",
        },
        {
          action: "Case Closed",
          date: "23 Sep 2026, 04:00 PM",
          officer: "OFF-115",
        },
      ],
    },
  ];
  // -----------------------------------------
  // KIT EXPIRY / VALIDATION DATA
  // -----------------------------------------

  const expiredKits = adminKits.filter((kit) => kit.status === "Expired");

  const expiringKits = adminKits.filter(
    (kit) => kit.status === "Expiring Soon",
  );
  // -----------------------------------------
  // ADMIN CASE LIST
  // -----------------------------------------
  if (adminScreen === "cases") {
    return (
      <ScrollView
        style={styles.dashboard}
        contentContainerStyle={styles.content}
      >
        <TouchableOpacity
          style={styles.previousButton}
          onPress={() => setAdminScreen("dashboard")}
        >
          <Text style={styles.previousButtonText}>← Previous</Text>
        </TouchableOpacity>

        <Text style={styles.historyHeading}>All Cases</Text>

        <Text style={styles.historyDescription}>
          View all registered cases and their complete details.
        </Text>

        <View style={styles.historyCountCard}>
          <Text style={styles.historyCountNumber}>248</Text>

          <Text style={styles.historyCountText}>Total Cases</Text>
        </View>

   {adminCases.map((item, index) => (
  <TouchableOpacity
    key={`${item.id}-${index}`}
    style={styles.adminCaseCard}
    onPress={() => {
      setSelectedAdminCase(item);
      setAdminScreen("caseDetails");
    }}
  >
            <View style={styles.adminCaseHeader}>
              <Text style={styles.adminCaseId}>{item.id}</Text>

              <Text
                style={
                  item.status === "Active"
                    ? styles.caseActiveStatus
                    : styles.caseClosedStatus
                }
              >
                ● {item.status}
              </Text>
            </View>

            <Text style={styles.adminCaseNumber}>{item.caseNumber}</Text>

            <Text style={styles.adminCaseDetails}>{item.caseType}</Text>

            <Text style={styles.adminCaseDetails}>📍 {item.location}</Text>

            <Text style={styles.adminCaseDetails}>👮 {item.officer}</Text>

            <Text style={styles.adminCaseDetails}>📅 {item.date}</Text>

            <Text style={styles.viewCaseText}>View Complete Case →</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  }

  // -----------------------------------------
  // ADMIN CASE DETAILS
  // -----------------------------------------
  if (adminScreen === "caseDetails" && selectedAdminCase) {
    return (
      <ScrollView
        style={styles.dashboard}
        contentContainerStyle={styles.content}
      >
        <TouchableOpacity
          style={styles.previousButton}
          onPress={() => setAdminScreen("cases")}
        >
          <Text style={styles.previousButtonText}>← Back to Cases</Text>
        </TouchableOpacity>

        <Text style={styles.historyHeading}>Case Details</Text>

        <View style={styles.adminCaseDetailHeader}>
          <Text style={styles.adminCaseDetailId}>{selectedAdminCase.id}</Text>

          <Text
            style={
              selectedAdminCase.status === "Active"
                ? styles.caseActiveStatus
                : styles.caseClosedStatus
            }
          >
            ● {selectedAdminCase.status}
          </Text>
        </View>

        {/* CASE INFORMATION */}
        <Text style={styles.sectionTitle}>Case Information</Text>

        <View style={styles.adminCard}>
          <AdminDetailRow label="Case ID" value={selectedAdminCase.id} />

          <AdminDetailRow
            label="FIR / Case Number"
            value={selectedAdminCase.caseNumber}
          />

          <AdminDetailRow
            label="Case Type"
            value={selectedAdminCase.caseType}
          />

          <AdminDetailRow
            label="Description"
            value={selectedAdminCase.description}
          />

          <AdminDetailRow label="Location" value={selectedAdminCase.location} />

          <AdminDetailRow label="Case Date" value={selectedAdminCase.date} />

          <AdminDetailRow
            label="Officer"
            value={`${selectedAdminCase.officerName} (${selectedAdminCase.officer})`}
          />

          <AdminDetailRow label="Status" value={selectedAdminCase.status} />
        </View>
        

        {/* PACKAGES */}
        <Text style={styles.sectionTitle}>Packages</Text>

        {selectedAdminCase.packages.map((pkg: any) => (
          <View style={styles.adminCaseSubCard} key={pkg.id}>
            <Text style={styles.adminCaseSubTitle}>📦 {pkg.id}</Text>

            <AdminDetailRow label="Package Type" value={pkg.type} />

            <AdminDetailRow label="Quantity" value={pkg.quantity} />

            <AdminDetailRow label="Weight" value={pkg.weight} />

            <AdminDetailRow label="Seal Number" value={pkg.sealNumber} />
          </View>
        ))}

        {/* SAMPLES */}
        <Text style={styles.sectionTitle}>Samples</Text>

        {selectedAdminCase.samples.map((sample: any) => (
          <View style={styles.adminCaseSubCard} key={sample.id}>
            <Text style={styles.adminCaseSubTitle}>🧪 {sample.id}</Text>

            <AdminDetailRow label="Package ID" value={sample.packageId} />

            <AdminDetailRow label="Status" value={sample.status} />
          </View>
        ))}
{/* =====================================================
   EVIDENCE DETAILS
===================================================== */}

<View style={styles.adminEvidenceCard}>

  <Text style={styles.adminEvidenceTitle}>
    Evidence Details
  </Text>

  <View style={styles.adminEvidenceDivider} />

  <View style={styles.adminEvidenceRow}>
    <Text style={styles.adminEvidenceLabel}>
      Evidence ID
    </Text>

    <Text style={styles.adminEvidenceValue}>
      EVD-{selectedAdminCase.id}-001
    </Text>
  </View>

  <View style={styles.adminEvidenceRow}>
    <Text style={styles.adminEvidenceLabel}>
      Case ID
    </Text>

    <Text style={styles.adminEvidenceValue}>
      {selectedAdminCase.id}
    </Text>
  </View>

  <View style={styles.adminEvidenceRow}>
    <Text style={styles.adminEvidenceLabel}>
      Package ID
    </Text>

    <Text style={styles.adminEvidenceValue}>
      {selectedAdminCase.packages?.[0]?.id || "Not available"}
    </Text>
  </View>

  <View style={styles.adminEvidenceRow}>
    <Text style={styles.adminEvidenceLabel}>
      Sample ID
    </Text>

    <Text style={styles.adminEvidenceValue}>
      {selectedAdminCase.samples?.[0]?.id || "Not available"}
    </Text>
  </View>

  <View style={styles.adminEvidenceRow}>
    <Text style={styles.adminEvidenceLabel}>
      Test ID
    </Text>

    <Text style={styles.adminEvidenceValue}>
      DST-123456
    </Text>
  </View>

  <View style={styles.adminEvidenceRow}>
    <Text style={styles.adminEvidenceLabel}>
      Evidence Type
    </Text>

    <Text style={styles.adminEvidenceValue}>
      Photo
    </Text>
  </View>


  {/* ================= TEST / SAMPLE PHOTO ================= */}

  <Text style={styles.adminEvidencePhotoTitle}>
    Test Photo
  </Text>

  {selectedAdminCase.samples?.[0]?.evidencePhoto ? (
    <Image
      source={{
        uri: selectedAdminCase.samples[0].evidencePhoto,
      }}
      style={styles.adminEvidenceImage}
      resizeMode="cover"
    />
  ) : (
    <View style={styles.adminNoEvidencePhoto}>
      <Text style={styles.adminNoEvidenceText}>
        Test Photo Not Available
      </Text>
    </View>
  )}


  {/* ================= PACKAGE PHOTO ================= */}

  <Text style={styles.adminEvidencePhotoTitle}>
    Package Photo
  </Text>

  {selectedAdminCase.packages?.[0]?.evidencePhoto ? (
    <Image
      source={{
        uri: selectedAdminCase.packages[0].evidencePhoto,
      }}
      style={styles.adminEvidenceImage}
      resizeMode="cover"
    />
  ) : (
    <View style={styles.adminNoEvidencePhoto}>
      <Text style={styles.adminNoEvidenceText}>
        Package Photo Not Available
      </Text>
    </View>
  )}

</View>
        {/* TESTS */}
        <Text style={styles.sectionTitle}>Drug Tests</Text>

        {selectedAdminCase.tests.length === 0 ? (
          <View style={styles.adminCard}>
            <Text style={styles.emptyCaseText}>
              No drug test performed yet.
            </Text>
          </View>
        ) : (
          selectedAdminCase.tests.map((test: any) => (
            <View style={styles.adminCaseSubCard} key={test.id}>
              <Text style={styles.adminCaseSubTitle}>🔬 {test.id}</Text>

              <AdminDetailRow label="Result" value={test.result} />

              <AdminDetailRow
                label="Confidence"
                value={`${test.confidence}%`}
              />

              <AdminDetailRow label="Date & Time" value={test.date} />
            </View>
          ))
        )}

               {/* CHAIN OF CUSTODY */}
        <Text style={styles.sectionTitle}>Chain of Custody</Text>

        <View style={styles.adminCard}>
          {selectedAdminCase.custody.map((event: any, index: number) => (
            <View style={styles.custodyRow} key={index}>
              <View style={styles.custodyDot}>
                <Text style={styles.custodyDotText}>✓</Text>
              </View>

              <View style={styles.custodyInfo}>
                <Text style={styles.custodyAction}>{event.action}</Text>

                <Text style={styles.custodyDetails}>{event.date}</Text>

                <Text style={styles.custodyDetails}>
                  Officer: {event.officer}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* FINAL REPORT BUTTON */}
        <TouchableOpacity
          style={styles.finalReportButton}
          onPress={() => setAdminScreen("finalReport")}
        >
          <Text style={styles.finalReportButtonIcon}>📄</Text>

          <View>
            <Text style={styles.finalReportButtonTitle}>
              Final Report
            </Text>

            <Text style={styles.finalReportButtonSubtitle}>
              View complete case report and generate PDF
            </Text>
          </View>
        </TouchableOpacity>

      </ScrollView>
    );
  }

  // ==========================================
  // FINAL REPORT SCREEN
  // ==========================================
  if (adminScreen === "finalReport" && selectedAdminCase) {
    return (
      <AdminFinalReport
        selectedCase={selectedAdminCase}
        onPrevious={() => setAdminScreen("caseDetails")}
      />
    );
  }

  if (adminScreen === "scan") {
    return (
      <View style={{ flex: 1 }}>
        <ScanTest
          testHistory={testHistory}
          onPrevious={() => setAdminScreen("dashboard")}
          onReport={(test) => {
            setAdminSelectedReport(test);
            setAdminScreen("report");
          }}
        />
      </View>
    );
  }

  if (adminScreen === "report" && adminSelectedReport) {
    return (
      <View style={{ flex: 1 }}>
        <TestReport
          test={adminSelectedReport}
          onPrevious={() => setAdminScreen("scan")}
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.dashboard} contentContainerStyle={styles.content}>
      <View style={styles.adminHeader}>
        <View>
          <Text style={styles.adminSmallText}>DrugSure Administration</Text>

          <Text style={styles.adminTitle}>Admin Dashboard</Text>
        </View>

        <TouchableOpacity onPress={onLogout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.adminScanButton}
        onPress={() => setAdminScreen("scan")}
      >
        <View style={styles.adminScanIconBox}>
          <Text style={styles.adminScanIcon}>📷</Text>
        </View>

        <View style={styles.adminScanTextBox}>
          <Text style={styles.adminScanTitle}>Scan Test QR</Text>
          <Text style={styles.adminScanSubtitle}>
            Scan an officer's QR code to instantly view the digital test report
          </Text>
        </View>

        <Text style={styles.adminScanArrow}>›</Text>
      </TouchableOpacity>

      <View style={styles.adminWelcomeCard}>
        <View>
          <Text style={styles.adminWelcomeTitle}>
            Welcome, Administrator 👋
          </Text>

          <Text style={styles.adminWelcomeText}>
            Monitor field drug testing activity and officers.
          </Text>
        </View>

        <Text style={styles.adminBadge}>ADMIN</Text>
      </View>

      <Text style={styles.sectionTitle}>System Overview</Text>

      <View style={styles.adminStatsRow}>
        {/* TOTAL CASES */}
        <TouchableOpacity
          style={styles.adminStatCard}
          onPress={() => setAdminScreen("cases")}
        >
          <Text style={styles.adminStatIcon}>📁</Text>

          <Text style={styles.adminStatNumber}>248</Text>

          <Text style={styles.adminStatLabel}>Total Cases</Text>

          <Text style={styles.adminStatTapText}>Tap to view →</Text>
        </TouchableOpacity>

        {/* TOTAL TESTS */}
        <View style={styles.adminStatCard}>
          <Text style={styles.adminStatIcon}>🧪</Text>

          <Text style={styles.adminStatNumber}>{totalTests}</Text>

          <Text style={styles.adminStatLabel}>Total Tests</Text>
        </View>
      </View>

      <View style={styles.adminStatsRow}>
        {/* OFFICERS */}
        <View style={styles.adminStatCard}>
          <Text style={styles.adminStatIcon}>👮</Text>

          <Text style={styles.adminStatNumber}>{totalOfficers}</Text>

          <Text style={styles.adminStatLabel}>Officers</Text>
        </View>

        {/* ACTIVE CASES */}
        <TouchableOpacity
          style={styles.adminStatCard}
          onPress={() => setAdminScreen("cases")}
        >
          <Text style={styles.adminStatIcon}>🟢</Text>

          <Text style={styles.adminStatNumber}>
            {adminCases.filter((item) => item.status === "Active").length}
          </Text>

          <Text style={styles.adminStatLabel}>Active Cases</Text>

          <Text style={styles.adminStatTapText}>Tap to view →</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.adminStatsRow}>
        <View style={styles.adminStatCard}>
          <Text style={styles.adminPositiveNumber}>{positive}</Text>

          <Text style={styles.adminStatLabel}>Positive</Text>
        </View>

        <View style={styles.adminStatCard}>
          <Text style={styles.adminNegativeNumber}>{negative}</Text>

          <Text style={styles.adminStatLabel}>Negative</Text>
        </View>

        <View style={styles.adminStatCard}>
          <Text style={styles.adminInconclusiveNumber}>{inconclusive}</Text>

          <Text style={styles.adminStatLabel}>Inconclusive</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Result Distribution</Text>

      <View style={styles.adminCard}>
        <View style={styles.adminResultRow}>
          <Text style={styles.adminResultLabel}>🟢 Negative</Text>

          <Text style={styles.adminResultNumber}>
            {negative} ({negativePercent}%)
          </Text>
        </View>

        <View style={styles.adminProgressBackground}>
          <View
            style={[
              styles.adminNegativeBar,
              {
                width: `${negativePercent}%`,
              },
            ]}
          />
        </View>

        <View style={styles.adminResultRow}>
          <Text style={styles.adminResultLabel}>🔴 Positive</Text>

          <Text style={styles.adminResultNumber}>
            {positive} ({positivePercent}%)
          </Text>
        </View>

        <View style={styles.adminProgressBackground}>
          <View
            style={[
              styles.adminPositiveBar,
              {
                width: `${positivePercent}%`,
              },
            ]}
          />
        </View>

        <View style={styles.adminResultRow}>
          <Text style={styles.adminResultLabel}>🟡 Inconclusive</Text>

          <Text style={styles.adminResultNumber}>
            {inconclusive} ({inconclusivePercent}%)
          </Text>
        </View>

        <View style={styles.adminProgressBackground}>
          <View
            style={[
              styles.adminInconclusiveBar,
              {
                width: `${inconclusivePercent}%`,
              },
            ]}
          />
        </View>
      </View>
      {/* =====================================================
          KIT EXPIRY / VALIDATION ALERTS
      ===================================================== */}

      <Text style={styles.sectionTitle}>Kit Expiry / Validation Alerts</Text>

      <View style={styles.adminCard}>
        {/* EXPIRED KITS */}

        {expiredKits.map((kit) => (
          <View key={kit.id} style={styles.kitAlertRow}>
            <View style={styles.kitAlertIcon}>
              <Text>🔴</Text>
            </View>

            <View style={styles.kitAlertInfo}>
              <Text style={styles.kitAlertTitle}>{kit.id}</Text>

              <Text style={styles.kitAlertDetails}>{kit.type}</Text>

              <Text style={styles.kitAlertDetails}>Batch: {kit.batchNo}</Text>

              <Text style={styles.kitAlertExpiry}>
                Expired: {kit.expiryDate}
              </Text>
            </View>

            <Text style={styles.kitExpiredText}>EXPIRED</Text>
          </View>
        ))}

        {/* EXPIRING SOON */}

        {expiringKits.map((kit) => (
          <View key={kit.id} style={styles.kitAlertRow}>
            <View style={styles.kitAlertIcon}>
              <Text>⚠️</Text>
            </View>

            <View style={styles.kitAlertInfo}>
              <Text style={styles.kitAlertTitle}>{kit.id}</Text>

              <Text style={styles.kitAlertDetails}>{kit.type}</Text>

              <Text style={styles.kitAlertDetails}>Batch: {kit.batchNo}</Text>

              <Text style={styles.kitAlertExpiry}>
                Expires: {kit.expiryDate}
              </Text>
            </View>

            <Text style={styles.kitExpiringText}>EXPIRING</Text>
          </View>
        ))}

        {/* VALID KITS */}

        {adminKits
          .filter((kit) => kit.status === "Valid")
          .map((kit) => (
            <View key={kit.id} style={styles.kitAlertRow}>
              <View style={styles.kitAlertIcon}>
                <Text>🟢</Text>
              </View>

              <View style={styles.kitAlertInfo}>
                <Text style={styles.kitAlertTitle}>{kit.id}</Text>

                <Text style={styles.kitAlertDetails}>{kit.type}</Text>

                <Text style={styles.kitAlertDetails}>Batch: {kit.batchNo}</Text>

                <Text style={styles.kitAlertExpiry}>
                  Valid until: {kit.expiryDate}
                </Text>
              </View>

              <Text style={styles.kitValidText}>VALID</Text>
            </View>
          ))}
      </View>

      <Text style={styles.sectionTitle}>Officer Activity</Text>

      <View style={styles.adminCard}>
        <AdminOfficer
          id="OFF-102"
          name="Field Officer 102"
          tests="48 tests"
          status="Active"
        />

        <AdminOfficer
          id="OFF-108"
          name="Field Officer 108"
          tests="37 tests"
          status="Active"
        />

        <AdminOfficer
          id="OFF-115"
          name="Field Officer 115"
          tests="29 tests"
          status="Offline"
        />
      </View>

      <Text style={styles.sectionTitle}>Recent Tests</Text>

      {adminTests.map((test) => (
        <View style={styles.adminTestCard} key={test.id}>
          <View style={styles.adminTestLeft}>
            <Text style={styles.adminTestId}>{test.id}</Text>

            <Text style={styles.adminTestDetails}>Officer: {test.officer}</Text>

            <Text style={styles.adminTestDetails}>📍 {test.location}</Text>

            <Text style={styles.adminTestDetails}>{test.date}</Text>
          </View>

          <Text
            style={
              test.result === "POSITIVE"
                ? styles.positive
                : test.result === "NEGATIVE"
                  ? styles.negative
                  : styles.inconclusive
            }
          >
            {test.result}
          </Text>
        </View>
      ))}

      <Text style={styles.sectionTitle}>System Status</Text>

      <View style={styles.systemStatusCard}>
        <Text style={styles.systemStatusTitle}>🟢 All Systems Operational</Text>

        <Text style={styles.systemStatusText}>
          DrugSure field testing platform is currently running normally.
        </Text>
      </View>
    </ScrollView>
  );
}
/* =====================================================
   ADMIN FINAL REPORT
===================================================== */

function AdminFinalReport({
  selectedCase,
  onPrevious,
}: {
  selectedCase: any;
  onPrevious: () => void;
}) {
  const [reportVerified, setReportVerified] = useState(false);

  const reportId =
    selectedCase?.reportId ||
    `RPT-${selectedCase?.id || "CASE"}-${Date.now()
      .toString()
      .slice(-6)}`;

  const packages = selectedCase?.packages || [];
  const samples = selectedCase?.samples || [];

  const handleVerifyReport = () => {
    setReportVerified(true);

    Alert.alert(
      "Report Verified",
      "Digital verification completed successfully."
    );
  };

  const handleViewReport = () => {
    Alert.alert(
      "Final Report",
      "Complete final report is displayed on this screen."
    );
  };

  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      {/* HEADER */}

   <View style={styles.dashboardHeader}>

  <TouchableOpacity
    onPress={onPrevious}
    style={{ alignSelf: "flex-start", marginBottom: 12 }}
  >
    <Text style={styles.logout}>← Back</Text>
  </TouchableOpacity>

  <Text style={styles.smallText}>
    Laboratory Tracking
  </Text>

  <Text style={styles.dashboardTitle}>
    Lab Status
  </Text>

</View>

      {/* REPORT HEADER */}

      <View style={styles.finalReportHeaderCard}>
        <Text style={styles.finalReportHeading}>
          FINAL REPORT
        </Text>

        <Text style={styles.finalReportSubheading}>
          Digital Case & Laboratory Report
        </Text>

        <View style={styles.finalReportIdBox}>
          <Text style={styles.finalReportIdLabel}>
            Report ID
          </Text>

          <Text style={styles.finalReportIdValue}>
            {reportId}
          </Text>
        </View>
      </View>

      {/* REPORT DETAILS */}

      <FinalReportSection title="Report Details">
        <FinalReportRow
          label="Report ID"
          value={reportId}
        />

        <FinalReportRow
          label="Case ID"
          value={selectedCase?.id || "Not Available"}
        />
      </FinalReportSection>

      {/* OFFICER DETAILS */}

      <FinalReportSection title="Officer Details">
        <FinalReportRow
          label="Officer Name"
          value={
            selectedCase?.officerName ||
            officerProfile.name
          }
        />

        <FinalReportRow
          label="Officer ID"
          value={
            selectedCase?.officerId ||
            officerProfile.id
          }
        />

        <FinalReportRow
          label="Department"
          value={
            selectedCase?.department ||
            officerProfile.department
          }
        />
      </FinalReportSection>

      {/* SEARCH & SEIZURE */}

      <FinalReportSection title="Search & Seizure Details">
        <FinalReportRow
          label="Search Date"
          value={
            selectedCase?.searchDate ||
            "Not Available"
          }
        />

        <FinalReportRow
          label="Search Location"
          value={
            selectedCase?.searchLocation ||
            "Not Available"
          }
        />

        <FinalReportRow
          label="Seizure Reference"
          value={
            selectedCase?.seizureReference ||
            "Not Available"
          }
        />

        <FinalReportRow
          label="Seized Material"
          value={
            selectedCase?.seizedMaterial ||
            "Not Available"
          }
        />
      </FinalReportSection>

      {/* WITNESS DETAILS */}

      <FinalReportSection title="Witness Details">
        <FinalReportRow
          label="Witness 1"
          value={
            selectedCase?.witness1 ||
            "Not Available"
          }
        />

        <FinalReportRow
          label="Witness 2"
          value={
            selectedCase?.witness2 ||
            "Not Available"
          }
        />
      </FinalReportSection>

      {/* PACKAGE DETAILS */}

      <FinalReportSection title="Package Details">
        {packages.length === 0 ? (
          <FinalReportRow
            label="Packages"
            value="No package data available"
          />
        ) : (
          packages.map((pkg: any, index: number) => (
            <View
              key={pkg.id || index}
              style={styles.finalReportSubCard}
            >
              <Text style={styles.finalReportSubTitle}>
                Package {index + 1}
              </Text>

              <FinalReportRow
                label="Package ID"
                value={pkg.id || "Not Available"}
              />

              <FinalReportRow
                label="Description"
                value={
                  pkg.description ||
                  "Not Available"
                }
              />

              <FinalReportRow
                label="Weight"
                value={
                  pkg.weight ||
                  "Not Available"
                }
              />

              <FinalReportRow
                label="Status"
                value={
                  pkg.status ||
                  "Not Available"
                }
              />
            </View>
          ))
        )}
      </FinalReportSection>

      {/* DETECTION KIT */}

      <FinalReportSection title="Detection Kit Details">
        <FinalReportRow
          label="Kit Type"
          value={
            selectedCase?.detectionKitType ||
            "Colorimetric Field Test Kit"
          }
        />

        <FinalReportRow
          label="Kit ID"
          value={
            selectedCase?.detectionKitId ||
            "Not Available"
          }
        />

        <FinalReportRow
          label="Kit Batch Number"
          value={
            selectedCase?.kitBatchNumber ||
            "Not Available"
          }
        />

        <FinalReportRow
          label="Expiry Date"
          value={
            selectedCase?.kitExpiryDate ||
            "Not Available"
          }
        />
      </FinalReportSection>

      {/* FIELD TEST */}

      <FinalReportSection title="Field Test Details & Result">
        <FinalReportRow
          label="Test ID"
          value={
            selectedCase?.testId ||
            "DST-123456"
          }
        />

        <FinalReportRow
          label="Test Date"
          value={
            selectedCase?.testDate ||
            "Not Available"
          }
        />

        <FinalReportRow
          label="Field Test Result"
          value={
            selectedCase?.testResult ||
            "INCONCLUSIVE"
          }
        />

        <FinalReportRow
          label="Confidence"
          value={
            selectedCase?.confidence
              ? `${selectedCase.confidence}%`
              : "87%"
          }
        />
      </FinalReportSection>

      {/* SAMPLE DETAILS */}

      <FinalReportSection title="Sample Details">
        {samples.length === 0 ? (
          <FinalReportRow
            label="Samples"
            value="No sample data available"
          />
        ) : (
          samples.map((sample: any, index: number) => (
            <View
              key={sample.id || index}
              style={styles.finalReportSubCard}
            >
              <Text style={styles.finalReportSubTitle}>
                Sample {index + 1}
              </Text>

              <FinalReportRow
                label="Sample ID"
                value={
                  sample.id ||
                  "Not Available"
                }
              />

              <FinalReportRow
                label="Description"
                value={
                  sample.description ||
                  "Not Available"
                }
              />

              <FinalReportRow
                label="Weight"
                value={
                  sample.weight ||
                  "Not Available"
                }
              />

              <FinalReportRow
                label="Package ID"
                value={
                  sample.packageId ||
                  "Not Assigned"
                }
              />

              <FinalReportRow
                label="Lab Status"
                value={
                  sample.labStatus ||
                  "Not Sent"
                }
              />
            </View>
          ))
        )}
      </FinalReportSection>

      {/* PACKING & SEALING */}

      <FinalReportSection title="Packing & Sealing Details">
        <FinalReportRow
          label="Packing Status"
          value={
            selectedCase?.packingStatus ||
            "Completed"
          }
        />

        <FinalReportRow
          label="Sealing Status"
          value={
            selectedCase?.sealingStatus ||
            "Completed"
          }
        />

        <FinalReportRow
          label="Seal Number"
          value={
            selectedCase?.sealNumber ||
            "Not Available"
          }
        />

        <FinalReportRow
          label="Packed By"
          value={
            selectedCase?.packedBy ||
            officerProfile.id
          }
        />

        <FinalReportRow
          label="Packing Date"
          value={
            selectedCase?.packingDate ||
            "Not Available"
          }
        />
      </FinalReportSection>

      {/* DIGITAL EVIDENCE VERIFICATION */}

      <FinalReportSection title="Digital Evidence Verification">
        <FinalReportRow
          label="Evidence Integrity"
          value="Verified"
        />

        <FinalReportRow
          label="Image Hash"
          value={
            selectedCase?.imageHash ||
            "SHA-256 hash available"
          }
        />

        <FinalReportRow
          label="Evidence Status"
          value="Tamper-Evident"
        />

        <FinalReportRow
          label="Chain of Custody"
          value="Recorded"
        />

        <FinalReportRow
          label="Verification Status"
          value={
            reportVerified
              ? "Verified Successfully"
              : "Not Yet Verified"
          }
        />
      </FinalReportSection>

      {/* REPORT ACTIONS */}

      <View style={styles.reportActionsCard}>
        <Text style={styles.reportActionsTitle}>
          Report Actions
        </Text>

        <TouchableOpacity
          style={styles.reportActionButton}
          onPress={handleViewReport}
        >
          <Text style={styles.reportActionText}>
            👁 View Report
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.reportActionButton}
          onPress={() => {
            Alert.alert(
              "Generate PDF",
              "PDF generation will create the complete final report."
            );
          }}
        >
          <Text style={styles.reportActionText}>
            📄 Generate PDF
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.reportActionButton}
          onPress={() => {
            Alert.alert(
              "Download / Export",
              "Report is ready for export."
            );
          }}
        >
          <Text style={styles.reportActionText}>
            ⬇ Download / Export
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.reportActionButton}
          onPress={handleVerifyReport}
        >
          <Text style={styles.reportActionText}>
            ✓ Verify Report
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.reportActionButton}
          onPress={() => {
            Alert.alert(
              "Share Report",
              "Report can be shared with an authorised system."
            );
          }}
        >
          <Text style={styles.reportActionText}>
            📤 Share / Send to Authorised System
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
function FinalReportSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.finalReportSection}>
      <Text style={styles.finalReportSectionTitle}>
        {title}
      </Text>

      <View style={styles.finalReportDivider} />

      {children}
    </View>
  );
}

function FinalReportRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View style={styles.finalReportRow}>
      <Text style={styles.finalReportLabel}>
        {label}
      </Text>

      <Text style={styles.finalReportValue}>
        {value}
      </Text>
    </View>
  );
}
function AdminDetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.adminDetailRow}>
      <Text style={styles.adminDetailLabel}>{label}</Text>

      <Text style={styles.adminDetailValue}>{value}</Text>
    </View>
  );
}

function AdminOfficer({
  id,
  name,
  tests,
  status,
}: {
  id: string;
  name: string;
  tests: string;
  status: string;
}) {
  return (
    <View style={styles.adminOfficerRow}>
      <View style={styles.adminOfficerIcon}>
        <Text style={styles.adminOfficerEmoji}>👮</Text>
      </View>

      <View style={styles.adminOfficerInfo}>
        <Text style={styles.adminOfficerName}>{name}</Text>

        <Text style={styles.adminOfficerId}>
          {id} • {tests}
        </Text>
      </View>

      <Text
        style={
          status === "Active" ? styles.officerActive : styles.officerOffline
        }
      >
        ● {status}
      </Text>
    </View>
  );
}

/* =====================================================
   ANALYTICS
===================================================== */

function Analytics({
  onPrevious,
  cases,
  testHistory,
}: {
  onPrevious: () => void;
  cases: any[];
  testHistory: TestRecord[];
}) {
  const [analyticsScreen, setAnalyticsScreen] = useState<
  | "dashboard"
  | "cases"
  | "caseDetails"
  | "packages"
  | "packageDetails"
  | "tests"
  | "testDetails"
  | "labSamples"
  | "labSampleDetails"
  | "labReports"
  | "labReportDetails"
>("dashboard");

const [selectedAnalyticsItem, setSelectedAnalyticsItem] =
  useState<any>(null);
  // -----------------------------------------
  // ADMIN ANALYTICS STATISTICS
  // -----------------------------------------
const totalCases = cases.length;

const totalPackagesTested = cases.reduce(
  (total, caseItem) =>
    total + (caseItem.packages?.length || 0),
  0
);

const totalFieldTests = testHistory.length;

const positive = testHistory.filter(
  (test) => test.result === "POSITIVE"
).length;

const negative = testHistory.filter(
  (test) => test.result === "NEGATIVE"
).length;

const inconclusive = testHistory.filter(
  (test) => test.result === "INCONCLUSIVE"
).length;

const samplesSentToLab = cases.reduce(
  (total, caseItem) =>
    total +
    (caseItem.samples || []).filter(
      (sample: any) => sample.labStatus === "Sent"
    ).length,
  0
);

const labReportsReceived = cases.reduce(
  (total, caseItem) =>
    total +
    (caseItem.samples || []).filter(
      (sample: any) => sample.labStatus === "Report Received"
    ).length,
  0
);
const allPackages = cases.flatMap((caseItem) =>
  (caseItem.packages || []).map((pkg: any) => ({
    ...pkg,
    caseId: caseItem.id,
    caseNumber: caseItem.caseNumber,
    location: caseItem.location,
    officer: caseItem.officer,
  })),
);

const allSamples = cases.flatMap((caseItem) =>
  (caseItem.samples || []).map((sample: any) => ({
    ...sample,
    caseId: caseItem.id,
    caseNumber: caseItem.caseNumber,
    location: caseItem.location,
    officer: caseItem.officer,
  })),
);

const labSamplesSent = allSamples.filter(
  (sample: any) =>
    sample.labStatus === "Sent" ||
    sample.labStatus === "Report Received",
);

const labReports = allSamples.filter(
  (sample: any) => sample.labStatus === "Report Received",
);
  const [filterType, setFilterType] = useState<
    "All" | "Date" | "Date Range" | "Location / Unit"
  >("All");

  const [selectedLocation, setSelectedLocation] = useState("All Locations");

  const [selectedDate, setSelectedDate] = useState("");

  const [startDate, setStartDate] = useState("");

  const [endDate, setEndDate] = useState("");

  const [showLocationList, setShowLocationList] = useState(false);

  const locations = ["All Locations", "Indore", "Bhopal"];

  const positivePercent = Math.round((positive / totalFieldTests) * 100);

  const negativePercent = Math.round((negative / totalFieldTests) * 100);

  const inconclusivePercent = Math.round(
    (inconclusive / totalFieldTests) * 100,
  );
  if (
  analyticsScreen === "caseDetails" &&
  selectedAnalyticsItem
) {
  const caseItem = selectedAnalyticsItem;

  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity
        style={styles.previousButton}
        onPress={() => {
          setSelectedAnalyticsItem(null);
          setAnalyticsScreen("cases");
        }}
      >
        <Text style={styles.previousButtonText}>
          ← Back to All Cases
        </Text>
      </TouchableOpacity>

      <Text style={styles.historyHeading}>
        Case Details
      </Text>

      <View style={styles.analyticsCard}>
        <Text style={styles.adminCaseId}>
          {caseItem.id}
        </Text>

        <AdminDetailRow
          label="Case Number"
          value={caseItem.caseNumber || "Not available"}
        />

        <AdminDetailRow
          label="Case Type"
          value={caseItem.caseType || "Not specified"}
        />

        <AdminDetailRow
          label="Officer"
          value={caseItem.officer || "Not available"}
        />

        <AdminDetailRow
          label="Officer ID"
          value={caseItem.officerId || "Not available"}
        />

        <AdminDetailRow
          label="Department"
          value={caseItem.department || "Not available"}
        />

        <AdminDetailRow
          label="Location"
          value={caseItem.location || "Not available"}
        />

        <AdminDetailRow
          label="Status"
          value={caseItem.status || "Not available"}
        />
      </View>

      {/* ================= EVIDENCE DETAILS ================= */}

      <Text style={styles.sectionTitle}>
        Evidence Details
      </Text>

      <View style={styles.analyticsCard}>

        <AdminDetailRow
          label="Evidence ID"
          value={
            caseItem.evidenceId ||
            `EVD-${caseItem.id}`
          }
        />

        <AdminDetailRow
          label="Case ID"
          value={caseItem.id || "Not available"}
        />

        <AdminDetailRow
          label="Package ID"
          value={
            caseItem.packages?.[0]?.id ||
            "Not linked"
          }
        />

        <AdminDetailRow
          label="Sample ID"
          value={
            caseItem.samples?.[0]?.id ||
            "Not linked"
          }
        />

        <AdminDetailRow
          label="Test ID"
          value={
            caseItem.tests?.[0]?.id ||
            "Not linked"
          }
        />

        <AdminDetailRow
          label="Evidence Type"
          value={caseItem.evidenceType || "Photo"}
        />

        <AdminDetailRow
          label="Test Photo"
          value={
            caseItem.testPhoto
              ? "Uploaded"
              : "Not uploaded"
          }
        />

        <AdminDetailRow
          label="Package Photo"
          value={
            caseItem.packages?.[0]?.evidencePhoto
              ? "Uploaded"
              : "Not uploaded"
          }
        />

        <AdminDetailRow
          label="Seal Photo"
          value={
            caseItem.sealPhoto
              ? "Uploaded"
              : "Not uploaded"
          }
        />

        <AdminDetailRow
          label="Report"
          value={
            caseItem.report
              ? "Available"
              : "Not available"
          }
        />

        <AdminDetailRow
          label="Uploaded By"
          value={
            caseItem.uploadedBy ||
            caseItem.officer ||
            "Not available"
          }
        />

      </View>
      <Text style={styles.sectionTitle}>
        Packages
      </Text>

      {(caseItem.packages || []).map((pkg: any) => (
        <View
          key={pkg.id}
          style={styles.adminCaseCard}
        >
          <Text style={styles.adminCaseId}>
            {pkg.id}
          </Text>

          <Text style={styles.adminCaseDetails}>
            Package Number: {pkg.packageNumber}
          </Text>

          <Text style={styles.adminCaseDetails}>
            Status: {pkg.status}
          </Text>
        </View>
      ))}

      <Text style={styles.sectionTitle}>
        Samples
      </Text>

      {(caseItem.samples || []).map((sample: any) => (
        <View
          key={sample.id}
          style={styles.adminCaseCard}
        >
          <Text style={styles.adminCaseId}>
            {sample.id}
          </Text>

          <Text style={styles.adminCaseDetails}>
            Sample Number: {sample.sampleNumber}
          </Text>

          <Text style={styles.adminCaseDetails}>
            Lab Status: {sample.labStatus}
          </Text>
        </View>
      ))}

      <Text style={styles.sectionTitle}>
        Field Tests
      </Text>

      {(caseItem.tests || []).length === 0 ? (
        <View style={styles.analyticsCard}>
          <Text>No field tests recorded for this case.</Text>
        </View>
      ) : (
        caseItem.tests.map((test: any) => (
          <View
            key={test.id}
            style={styles.adminCaseCard}
          >
            <Text style={styles.adminCaseId}>
              {test.id}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Result: {test.result}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Confidence: {test.confidence}%
            </Text>
          </View>
        ))
      )}

      <Text style={styles.sectionTitle}>
        Chain of Custody
      </Text>

      {(caseItem.chainOfCustody || []).map(
        (event: any, index: number) => (
          <View
            key={index}
            style={styles.adminCaseCard}
          >
            <Text style={styles.adminCaseId}>
              {event.action}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Officer: {event.officer}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Officer ID: {event.officerId}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Date: {event.date}
            </Text>
          </View>
        ),
      )}
    </ScrollView>
  );
}
if (
  analyticsScreen === "packageDetails" &&
  selectedAnalyticsItem
) {
  const pkg = selectedAnalyticsItem;

  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity
        style={styles.previousButton}
        onPress={() => {
          setSelectedAnalyticsItem(null);
          setAnalyticsScreen("packages");
        }}
      >
        <Text style={styles.previousButtonText}>
          ← Back to Packages
        </Text>
      </TouchableOpacity>

      <Text style={styles.historyHeading}>
        Package Details
      </Text>

      <View style={styles.analyticsCard}>
        <AdminDetailRow
          label="Package ID"
          value={pkg.id || "Not available"}
        />

        <AdminDetailRow
          label="Package Number"
          value={String(pkg.packageNumber || "Not available")}
        />

        <AdminDetailRow
          label="Case Number"
          value={pkg.caseNumber || "Not available"}
        />

        <AdminDetailRow
          label="Case ID"
          value={pkg.caseId || "Not available"}
        />

        <AdminDetailRow
          label="Location"
          value={pkg.location || "Not available"}
        />

        <AdminDetailRow
          label="Officer"
          value={pkg.officer || "Not available"}
        />

        <AdminDetailRow
          label="Status"
          value={pkg.status || "Not available"}
        />
      </View>
    </ScrollView>
  );
}
if (analyticsScreen === "packages") {
  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity
        style={styles.previousButton}
        onPress={() => setAnalyticsScreen("dashboard")}
      >
        <Text style={styles.previousButtonText}>
          ← Back to Analytics
        </Text>
      </TouchableOpacity>

      <Text style={styles.historyHeading}>
        All Packages
      </Text>

      <Text style={styles.historyDescription}>
        {allPackages.length} packages registered in the system.
      </Text>

      {allPackages.length === 0 ? (
        <View style={styles.analyticsCard}>
          <Text>No packages available.</Text>
        </View>
      ) : (
        allPackages.map((pkg: any) => (
          <TouchableOpacity
            key={pkg.id}
            style={styles.adminCaseCard}
            onPress={() => {
              setSelectedAnalyticsItem(pkg);
              setAnalyticsScreen("packageDetails");
            }}
          >
            <Text style={styles.adminCaseId}>
              {pkg.id}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Case: {pkg.caseNumber}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Package Number: {pkg.packageNumber}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Status: {pkg.status}
            </Text>

            <Text style={styles.viewCaseText}>
              View Package Details →
            </Text>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}
if (
  analyticsScreen === "testDetails" &&
  selectedAnalyticsItem
) {
  const test = selectedAnalyticsItem;

  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity
        style={styles.previousButton}
        onPress={() => {
          setSelectedAnalyticsItem(null);
          setAnalyticsScreen("tests");
        }}
      >
        <Text style={styles.previousButtonText}>
          ← Back to Field Tests
        </Text>
      </TouchableOpacity>

      <Text style={styles.historyHeading}>
        Field Test Details
      </Text>

      <View style={styles.analyticsCard}>
        <AdminDetailRow
          label="Test ID"
          value={test.id || "Not available"}
        />

        <AdminDetailRow
          label="Result"
          value={test.result || "Not available"}
        />

        <AdminDetailRow
          label="Confidence"
          value={`${test.confidence ?? "Not available"}%`}
        />

        <AdminDetailRow
          label="Date"
          value={test.date || "Not available"}
        />

        <AdminDetailRow
          label="Officer"
          value={test.officer || "Not available"}
        />
      </View>
    </ScrollView>
  );
}
if (analyticsScreen === "tests") {
  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity
        style={styles.previousButton}
        onPress={() => setAnalyticsScreen("dashboard")}
      >
        <Text style={styles.previousButtonText}>
          ← Back to Analytics
        </Text>
      </TouchableOpacity>

      <Text style={styles.historyHeading}>
        All Field Tests
      </Text>

      <Text style={styles.historyDescription}>
        {testHistory.length} field tests recorded.
      </Text>

      {testHistory.length === 0 ? (
        <View style={styles.analyticsCard}>
          <Text>No field tests available.</Text>
        </View>
      ) : (
        testHistory.map((test) => (
          <TouchableOpacity
            key={test.id}
            style={styles.adminCaseCard}
            onPress={() => {
              setSelectedAnalyticsItem(test);
              setAnalyticsScreen("testDetails");
            }}
          >
            <Text style={styles.adminCaseId}>
              {test.id}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Result: {test.result}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Confidence: {test.confidence}%
            </Text>

            <Text style={styles.adminCaseDetails}>
              Officer: {test.officer}
            </Text>

            <Text style={styles.viewCaseText}>
              View Test Details →
            </Text>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}
if (
  analyticsScreen === "labSampleDetails" &&
  selectedAnalyticsItem
) {
  const sample = selectedAnalyticsItem;

  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity
        style={styles.previousButton}
        onPress={() => {
          setSelectedAnalyticsItem(null);
          setAnalyticsScreen("labSamples");
        }}
      >
        <Text style={styles.previousButtonText}>
          ← Back to Lab Samples
        </Text>
      </TouchableOpacity>

      <Text style={styles.historyHeading}>
        Sample Details
      </Text>

      <View style={styles.analyticsCard}>
        <AdminDetailRow
          label="Sample ID"
          value={sample.id || "Not available"}
        />

        <AdminDetailRow
          label="Sample Number"
          value={String(sample.sampleNumber || "Not available")}
        />

        <AdminDetailRow
          label="Case Number"
          value={sample.caseNumber || "Not available"}
        />

        <AdminDetailRow
          label="Case ID"
          value={sample.caseId || "Not available"}
        />

        <AdminDetailRow
          label="Lab Status"
          value={sample.labStatus || "Not available"}
        />

        <AdminDetailRow
          label="Officer"
          value={sample.officer || "Not available"}
        />

        <AdminDetailRow
          label="Location"
          value={sample.location || "Not available"}
        />
      </View>
    </ScrollView>
  );
}
if (analyticsScreen === "labSamples") {
  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity
        style={styles.previousButton}
        onPress={() => setAnalyticsScreen("dashboard")}
      >
        <Text style={styles.previousButtonText}>
          ← Back to Analytics
        </Text>
      </TouchableOpacity>

      <Text style={styles.historyHeading}>
        Samples Sent to Lab
      </Text>

      <Text style={styles.historyDescription}>
        {labSamplesSent.length} samples sent to laboratory.
      </Text>

      {labSamplesSent.length === 0 ? (
        <View style={styles.analyticsCard}>
          <Text>
            No samples have been sent to the lab yet.
          </Text>
        </View>
      ) : (
        labSamplesSent.map((sample: any) => (
          <TouchableOpacity
            key={sample.id}
            style={styles.adminCaseCard}
            onPress={() => {
              setSelectedAnalyticsItem(sample);
              setAnalyticsScreen("labSampleDetails");
            }}
          >
            <Text style={styles.adminCaseId}>
              {sample.id}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Case: {sample.caseNumber}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Lab Status: {sample.labStatus}
            </Text>

            <Text style={styles.viewCaseText}>
              View Sample Details →
            </Text>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}
if (
  analyticsScreen === "labReportDetails" &&
  selectedAnalyticsItem
) {
  const report = selectedAnalyticsItem;

  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity
        style={styles.previousButton}
        onPress={() => {
          setSelectedAnalyticsItem(null);
          setAnalyticsScreen("labReports");
        }}
      >
        <Text style={styles.previousButtonText}>
          ← Back to Lab Reports
        </Text>
      </TouchableOpacity>

      <Text style={styles.historyHeading}>
        Lab Report Details
      </Text>

      <View style={styles.analyticsCard}>
        <AdminDetailRow
          label="Sample ID"
          value={report.id || "Not available"}
        />

        <AdminDetailRow
          label="Case Number"
          value={report.caseNumber || "Not available"}
        />

        <AdminDetailRow
          label="Lab Status"
          value={report.labStatus || "Not available"}
        />

        <AdminDetailRow
          label="Officer"
          value={report.officer || "Not available"}
        />

        <AdminDetailRow
          label="Location"
          value={report.location || "Not available"}
        />
      </View>
    </ScrollView>
  );
}
if (analyticsScreen === "labReports") {
  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity
        style={styles.previousButton}
        onPress={() => setAnalyticsScreen("dashboard")}
      >
        <Text style={styles.previousButtonText}>
          ← Back to Analytics
        </Text>
      </TouchableOpacity>

      <Text style={styles.historyHeading}>
        Lab Reports Received
      </Text>

      <Text style={styles.historyDescription}>
        {labReports.length} laboratory reports received.
      </Text>

      {labReports.length === 0 ? (
        <View style={styles.analyticsCard}>
          <Text>
            No lab reports have been received yet.
          </Text>
        </View>
      ) : (
        labReports.map((report: any) => (
          <TouchableOpacity
            key={report.id}
            style={styles.adminCaseCard}
            onPress={() => {
              setSelectedAnalyticsItem(report);
              setAnalyticsScreen("labReportDetails");
            }}
          >
            <Text style={styles.adminCaseId}>
              Report — {report.id}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Case: {report.caseNumber}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Status: {report.labStatus}
            </Text>

            <Text style={styles.viewCaseText}>
              View Report Details →
            </Text>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}
if (analyticsScreen === "cases") {
  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity
        style={styles.previousButton}
        onPress={() => setAnalyticsScreen("dashboard")}
      >
        <Text style={styles.previousButtonText}>← Back to Analytics</Text>
      </TouchableOpacity>

      <Text style={styles.historyHeading}>All Cases</Text>

      <Text style={styles.historyDescription}>
        {cases.length} cases registered in the system.
      </Text>

      {cases.length === 0 ? (
        <View style={styles.analyticsCard}>
          <Text style={styles.emptyCaseText}>
            No cases available.
          </Text>
        </View>
      ) : (
        cases.map((caseItem) => (
          <TouchableOpacity
            key={caseItem.id}
            style={styles.adminCaseCard}
            onPress={() => {
  setSelectedAnalyticsItem(caseItem);
  setAnalyticsScreen("caseDetails");
}}
          >
            <Text style={styles.adminCaseId}>
              {caseItem.id}
            </Text>

            <Text style={styles.adminCaseNumber}>
              {caseItem.caseNumber}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Type: {caseItem.caseType}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Location: {caseItem.location}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Packages: {caseItem.packages?.length || 0}
            </Text>

            <Text style={styles.adminCaseDetails}>
              Samples: {caseItem.samples?.length || 0}
            </Text>

            <Text style={styles.viewCaseText}>
              View Case Details →
            </Text>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}
  return (
    <ScrollView style={styles.dashboard} contentContainerStyle={styles.content}>
      {/* -----------------------------------------
          PREVIOUS
      ----------------------------------------- */}

      <TouchableOpacity style={styles.previousButton} onPress={onPrevious}>
        <Text style={styles.previousButtonText}>← Previous</Text>
      </TouchableOpacity>

      {/* -----------------------------------------
          HEADER
      ----------------------------------------- */}

      <Text style={styles.historyHeading}>Analytics</Text>

      <Text style={styles.historyDescription}>
        Statistics, trends and reports from field drug testing activity.
      </Text>

      {/* -----------------------------------------
          FILTERS
      ----------------------------------------- */}

      <Text style={styles.sectionTitle}>Filters</Text>

      <View style={styles.analyticsFilterCard}>
        <Text style={styles.analyticsFilterLabel}>Filter By</Text>

        <View style={styles.analyticsFilterButtons}>
          {["All", "Date", "Date Range", "Location / Unit"].map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.analyticsFilterButton,
                filterType === filter && styles.analyticsFilterButtonActive,
              ]}
              onPress={() => setFilterType(filter as any)}
            >
              <Text
                style={[
                  styles.analyticsFilterButtonText,
                  filterType === filter &&
                    styles.analyticsFilterButtonTextActive,
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* DATE */}

        {filterType === "Date" && (
          <View style={styles.analyticsInputBox}>
            <Text style={styles.analyticsInputLabel}>Date</Text>

            <TextInput
              style={styles.analyticsInput}
              placeholder="DD/MM/YYYY"
              value={selectedDate}
              onChangeText={setSelectedDate}
            />
          </View>
        )}

        {/* DATE RANGE */}

        {filterType === "Date Range" && (
          <View>
            <Text style={styles.analyticsInputLabel}>Start Date</Text>

            <TextInput
              style={styles.analyticsInput}
              placeholder="DD/MM/YYYY"
              value={startDate}
              onChangeText={setStartDate}
            />

            <Text style={styles.analyticsInputLabel}>End Date</Text>

            <TextInput
              style={styles.analyticsInput}
              placeholder="DD/MM/YYYY"
              value={endDate}
              onChangeText={setEndDate}
            />
          </View>
        )}

        {/* LOCATION */}

        {filterType === "Location / Unit" && (
          <View>
            <TouchableOpacity
              style={styles.analyticsDropdown}
              onPress={() => setShowLocationList(!showLocationList)}
            >
              <Text style={styles.analyticsDropdownText}>
                {selectedLocation}
              </Text>

              <Text>{showLocationList ? "▲" : "▼"}</Text>
            </TouchableOpacity>

            {showLocationList && (
              <View style={styles.analyticsDropdownList}>
                {locations.map((location) => (
                  <TouchableOpacity
                    key={location}
                    style={styles.analyticsDropdownOption}
                    onPress={() => {
                      setSelectedLocation(location);
                      setShowLocationList(false);
                    }}
                  >
                    <Text style={styles.analyticsDropdownOptionText}>
                      {location}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}
      </View>

      {/* -----------------------------------------
          STATISTICS
      ----------------------------------------- */}

      <Text style={styles.sectionTitle}>Statistics</Text>
      <View style={styles.adminStatsRow}>
<TouchableOpacity
  style={styles.analyticsStatCard}
  onPress={() => {
    setSelectedAnalyticsItem(null);
    setAnalyticsScreen("cases");
  }}
>
  <Text style={styles.analyticsStatIcon}>📁</Text>

  <Text style={styles.analyticsStatNumber}>{totalCases}</Text>

  <Text style={styles.analyticsStatLabel}>Total Cases</Text>

  <Text style={styles.analyticsStatTapText}>Tap to view →</Text>
</TouchableOpacity>

       <TouchableOpacity
  style={styles.analyticsStatCard}
  onPress={() => {
    setSelectedAnalyticsItem(null);
    setAnalyticsScreen("packages");
  }}
>
  <Text style={styles.analyticsStatIcon}>📦</Text>
  <Text style={styles.analyticsStatNumber}>{allPackages.length}</Text>
  <Text style={styles.analyticsStatLabel}>Total Packages Tested</Text>
  <Text style={styles.analyticsStatTapText}>Tap to view →</Text>
</TouchableOpacity>
      </View>

      <View style={styles.adminStatsRow}>
      <TouchableOpacity
  style={styles.analyticsStatCard}
  onPress={() => {
    setSelectedAnalyticsItem(null);
    setAnalyticsScreen("tests");
  }}
>
  <Text style={styles.analyticsStatIcon}>🧪</Text>
  <Text style={styles.analyticsStatNumber}>{testHistory.length}</Text>
  <Text style={styles.analyticsStatLabel}>Total Field Tests</Text>
  <Text style={styles.analyticsStatTapText}>Tap to view →</Text>
</TouchableOpacity>

        <TouchableOpacity
  style={styles.analyticsStatCard}
  onPress={() => {
    setSelectedAnalyticsItem(null);
    setAnalyticsScreen("labSamples");
  }}
>
  <Text style={styles.analyticsStatIcon}>🏥</Text>
  <Text style={styles.analyticsStatNumber}>{labSamplesSent.length}</Text>
  <Text style={styles.analyticsStatLabel}>Samples Sent to Lab</Text>
  <Text style={styles.analyticsStatTapText}>Tap to view →</Text>
</TouchableOpacity>
      </View>

      <View style={styles.adminStatsRow}>
     <TouchableOpacity
  style={styles.analyticsStatCard}
  onPress={() => {
    setSelectedAnalyticsItem(null);
    setAnalyticsScreen("labReports");
  }}
>
  <Text style={styles.analyticsStatIcon}>📄</Text>
  <Text style={styles.analyticsStatNumber}>{labReports.length}</Text>
  <Text style={styles.analyticsStatLabel}>Lab Reports Received</Text>
  <Text style={styles.analyticsStatTapText}>Tap to view →</Text>
</TouchableOpacity>
      </View>

      {/* -----------------------------------------
          TEST RESULTS
      ----------------------------------------- */}

      <Text style={styles.sectionTitle}>Field Test Results</Text>

      <View style={styles.analyticsCard}>
        <ResultRow emoji="🔴" label="Positive Tests" number={positive} />

        <ResultRow emoji="🟢" label="Negative Tests" number={negative} />

        <ResultRow
          emoji="🟡"
          label="Inconclusive Tests"
          number={inconclusive}
        />
      </View>

      {/* -----------------------------------------
          RESULT DISTRIBUTION
      ----------------------------------------- */}

      <View style={styles.analyticsCard}>
        <Text style={styles.analyticsCardTitle}>Result Distribution</Text>

        <Distribution
          label="Negative"
          percent={negativePercent}
          barStyle={styles.negativeBar}
        />

        <Distribution
          label="Positive"
          percent={positivePercent}
          barStyle={styles.positiveBar}
        />

        <Distribution
          label="Inconclusive"
          percent={inconclusivePercent}
          barStyle={styles.inconclusiveBar}
        />
      </View>

      {/* -----------------------------------------
          TRENDS
      ----------------------------------------- */}

      <Text style={styles.sectionTitle}>Trends</Text>

      <View style={styles.analyticsCard}>
        <Text style={styles.analyticsCardTitle}>Testing Activity Trend</Text>

        <View style={styles.trendRow}>
          <Text style={styles.trendLabel}>20 Sep</Text>

          <View style={styles.trendBarBackground}>
            <View style={[styles.trendBar, { width: "45%" }]} />
          </View>

          <Text style={styles.trendNumber}>32</Text>
        </View>

        <View style={styles.trendRow}>
          <Text style={styles.trendLabel}>21 Sep</Text>

          <View style={styles.trendBarBackground}>
            <View style={[styles.trendBar, { width: "65%" }]} />
          </View>

          <Text style={styles.trendNumber}>46</Text>
        </View>

        <View style={styles.trendRow}>
          <Text style={styles.trendLabel}>22 Sep</Text>

          <View style={styles.trendBarBackground}>
            <View style={[styles.trendBar, { width: "55%" }]} />
          </View>

          <Text style={styles.trendNumber}>39</Text>
        </View>

        <View style={styles.trendRow}>
          <Text style={styles.trendLabel}>23 Sep</Text>

          <View style={styles.trendBarBackground}>
            <View style={[styles.trendBar, { width: "80%" }]} />
          </View>

          <Text style={styles.trendNumber}>57</Text>
        </View>

        <View style={styles.trendRow}>
          <Text style={styles.trendLabel}>24 Sep</Text>

          <View style={styles.trendBarBackground}>
            <View style={[styles.trendBar, { width: "70%" }]} />
          </View>

          <Text style={styles.trendNumber}>49</Text>
        </View>

        <View style={styles.trendRow}>
          <Text style={styles.trendLabel}>25 Sep</Text>

          <View style={styles.trendBarBackground}>
            <View style={[styles.trendBar, { width: "92%" }]} />
          </View>

          <Text style={styles.trendNumber}>64</Text>
        </View>
      </View>

      {/* -----------------------------------------
          TESTING ACTIVITY
      ----------------------------------------- */}

      <View style={styles.analyticsCard}>
        <Text style={styles.analyticsCardTitle}>Testing Activity</Text>

        <Activity label="Today" number="64" />

        <Activity label="This Week" number="248" />

        <Activity label="This Month" number="516" />
      </View>
    </ScrollView>
  );
}

function ResultRow({
  emoji,
  label,
  number,
}: {
  emoji: string;
  label: string;
  number: number;
}) {
  return (
    <View style={styles.resultAnalyticsRow}>
      <Text style={styles.resultEmoji}>{emoji}</Text>

      <Text style={styles.resultAnalyticsLabel}>{label}</Text>

      <Text style={styles.resultAnalyticsNumber}>{number}</Text>
    </View>
  );
}

function Distribution({
  label,
  percent,
  barStyle,
}: {
  label: string;
  percent: number;
  barStyle: any;
}) {
  return (
    <View style={styles.distributionRow}>
      <View style={styles.distributionLabelRow}>
        <Text style={styles.analyticsLabel}>{label}</Text>

        <Text style={styles.analyticsPercent}>{percent}%</Text>
      </View>

      <View style={styles.distributionBarBackground}>
        <View
          style={[
            barStyle,
            {
              width: `${percent}%`,
            },
          ]}
        />
      </View>
    </View>
  );
}

function Activity({ label, number }: { label: string; number: string }) {
  return (
    <View style={styles.activityRow}>
      <Text style={styles.activityLabel}>{label}</Text>

      <Text style={styles.activityNumber}>{number}</Text>
    </View>
  );
}

/* =====================================================
   TEST HISTORY
===================================================== */

function TestHistory({
  testHistory,
  onPrevious,
}: {
  testHistory: TestRecord[];
  onPrevious: () => void;
}) {
  return (
    <ScrollView style={styles.dashboard} contentContainerStyle={styles.content}>
      {/* PREVIOUS BUTTON */}
      <TouchableOpacity style={styles.previousButton} onPress={onPrevious}>
        <Text style={styles.previousButtonText}>← Previous</Text>
      </TouchableOpacity>

      <Text style={styles.historyHeading}>Test History</Text>

      <Text style={styles.historyDescription}>
        Complete digital records of field drug tests.
      </Text>

      <View style={styles.historyCountCard}>
        <Text style={styles.historyCountNumber}>{testHistory.length}</Text>

        <Text style={styles.historyCountText}>Total Test Records</Text>
      </View>

      {testHistory.map((test) => (
        <View style={styles.historyCard} key={test.id}>
          <View style={styles.historyTop}>
            <View>
              <Text style={styles.historyTestId}>{test.id}</Text>

              <Text style={styles.historyDate}>{test.date}</Text>
            </View>

            <Text
              style={
                test.result === "NEGATIVE"
                  ? styles.negative
                  : test.result === "POSITIVE"
                    ? styles.positive
                    : styles.inconclusive
              }
            >
              {test.result}
            </Text>
          </View>

          <Text style={styles.historySectionTitle}>Test Details</Text>

          <View style={styles.historyRow}>
            <Text style={styles.historyLabel}>Test ID</Text>

            <Text style={styles.historyValue}>{test.id}</Text>
          </View>

          <View style={styles.historyRow}>
            <Text style={styles.historyLabel}>Result</Text>

            <Text style={styles.historyValue}>{test.result}</Text>
          </View>

          <View style={styles.historyRow}>
            <Text style={styles.historyLabel}>Confidence</Text>

            <Text style={styles.historyValue}>{test.confidence}%</Text>
          </View>

          <View style={styles.historyRow}>
            <Text style={styles.historyLabel}>Date & Time</Text>

            <Text style={styles.historyValue}>{test.date}</Text>
          </View>

          <View style={styles.historyRow}>
            <Text style={styles.historyLabel}>Officer ID</Text>

            <Text style={styles.historyValue}>{test.officer}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

/* =====================================================
   CREATE NEW CASE
===================================================== */

function CreateCase({
  onPrevious,
  officer,
  onCaseCreated,
}: {
  onPrevious: () => void;
  officer: {
    name: string;
    id: string;
    department: string;
  };
  onCaseCreated: (newCase: any) => void;
}) {
  const [caseId] = useState(
    "CASE-" + Math.floor(100000 + Math.random() * 900000),
  );
const scrollRef = useRef<ScrollView | null>(null);
const [openSamplePackageIndex, setOpenSamplePackageIndex] = useState<number | null>(null);
const scrollPosition = useRef(0);
  const [kitType, setKitType] = useState("");
  const [selectedKit, setSelectedKit] = useState<any>(null);
const [showKitList, setShowKitList] = useState(false);
  const [kitSerialNo, setKitSerialNo] = useState("");
  const [kitBatchNo, setKitBatchNo] = useState("");
  const [kitExpiryDate, setKitExpiryDate] = useState("");
  const [showKitTypes, setShowKitTypes] = useState(false);
const [caseType, setCaseType] = useState("");
const [showCaseTypeDropdown, setShowCaseTypeDropdown] = useState(false);
  const [caseNumber, setCaseNumber] = useState("");
  const [officerName, setOfficerName] = useState(officer.name);
  const [officerId, setOfficerId] = useState(officer.id);
  const [department, setDepartment] = useState(officer.department);
  const [location, setLocation] = useState("");
  const [caseLocation, setCaseLocation] = useState("");
  const [caseDate] = useState(new Date());
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationLoading, setLocationLoading] = useState(true);
  const [description, setDescription] = useState("");
  const [packagePhoto, setPackagePhoto] = useState<string | null>(null);
  const [showPackageCamera, setShowPackageCamera] = useState(false);
  const cameraRef = useRef<CameraView | null>(null);
  const [samplePhoto, setSamplePhoto] = useState<string | null>(null);
const [witnesses, setWitnesses] = useState<
  {
    name: string;
    idProofType: string;
    idProof: string;
    idProofPhoto: string | null;
    contact: string;
  }[]
>([]);

  const [witnessName, setWitnessName] = useState("");
  const [caseCreated, setCaseCreated] = useState(false);
  const [witnessIdProof, setWitnessIdProof] = useState("");
  const [witnessIdType, setWitnessIdType] = useState("");
const [showWitnessIdTypes, setShowWitnessIdTypes] = useState(false);
  const [witnessIdPhoto, setWitnessIdPhoto] = useState<string | null>(null);
const [showWitnessIdCamera, setShowWitnessIdCamera] = useState(false);
  const [witnessContact, setWitnessContact] = useState("");
 const [cameraMode, setCameraMode] = useState<
  "package" | "sample" | "witness" | null
>(null);
  const [packageCount, setPackageCount] = useState("");
  const [sampleCount, setSampleCount] = useState("");
  const [packageDetails, setPackageDetails] = useState<
  {
    id: string;
    description: string;
    weight: string;
  }[]
>([]);

const [sampleDetails, setSampleDetails] = useState<
  {
    id: string;
    description: string;
    weight: string;
    packageId: string;
  }[]
>([]);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
 const createCase = () => {
  // Only Case Number / FIR Number is required
  if (!caseNumber.trim()) {
    Alert.alert(
      "Missing Case Details",
      "Please enter the Case Number / FIR Number."
    );
    return;
  }

  const newCase = {
    id: caseId,
    caseNumber: caseNumber.trim(),
    caseType: caseType || "Not Specified",
    description: description,

    // Officer details
    officer: officerName,
    officerId: officerId,
    officerName: officerName,
    department: department,

    // Location
    location: caseLocation || "Location not available",
    latitude: latitude,
    longitude: longitude,

    // Date & status
    date: caseDate.toISOString(),
    status: "Active",

    // Packages
    packages: packageDetails.map((pkg, index) => ({
      id: pkg.id,
      packageNumber: index + 1,
      description: pkg.description,
      weight: pkg.weight,
      status: "Not Tested",
      evidencePhoto: packagePhoto,
    })),

    // Samples
    samples: sampleDetails.map((sample, index) => ({
      id: sample.id,
      sampleNumber: index + 1,
      description: sample.description,
      weight: sample.weight,
      packageId: sample.packageId,
      labStatus: "Not Sent",
      evidencePhoto: samplePhoto,
    })),

    // Tests
    tests: [],

    // Witnesses
    witnesses: witnesses,

    // Detection Kit
    kit: {
      type: kitType,
      serialNo: kitSerialNo,
      batchNo: kitBatchNo,
      expiryDate: kitExpiryDate,
    },

    // Chain of custody
    chainOfCustody: [
      {
        action: "Case Created",
        officer: officerName,
        officerId: officerId,
        date: new Date().toISOString(),
      },
    ],
  };

try {
  onCaseCreated(newCase);
  setCaseCreated(true);

} catch (error) {
    console.error("Create case error:", error);

    Alert.alert(
      "Save Failed",
      "The case could not be saved. Please try again."
    );
  }
};
  const fetchCaseLocation = async () => {
    try {
      setLocationLoading(true);

      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Location Permission Required",
          "Please allow location access to create a case.",
        );
        setCaseLocation("Location permission denied");
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const lat = location.coords.latitude;
      const lng = location.coords.longitude;

      setLatitude(lat);
      setLongitude(lng);

      const address = await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lng,
      });

      if (address.length > 0) {
        const place = address[0];

        const readableLocation = [
          place.name,
          place.street,
          place.district,
          place.city,
          place.region,
          place.postalCode,
        ]
          .filter(Boolean)
          .join(", ");

        setCaseLocation(readableLocation);
      } else {
        setCaseLocation(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
      }
    } catch (error) {
      console.log("GPS Error:", error);
      setCaseLocation("Unable to fetch location");
    } finally {
      setLocationLoading(false);
    }
  };

  useEffect(() => {
    fetchCaseLocation();
  }, []);
/* =====================================================
   CAMERA SCREEN
===================================================== */

if (cameraMode !== null || showPackageCamera) {

  const activeCameraMode = showPackageCamera
    ? "package"
    : cameraMode;

  // Camera permission check
  if (!cameraPermission?.granted) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#000",
          justifyContent: "center",
          alignItems: "center",
          padding: 25,
        }}
      >
        <Text
          style={{
            color: "#FFFFFF",
            fontSize: 20,
            fontWeight: "700",
            textAlign: "center",
            marginBottom: 20,
          }}
        >
          Camera Permission Required
        </Text>

        <TouchableOpacity
          style={{
            backgroundColor: "#FFFFFF",
            paddingVertical: 14,
            paddingHorizontal: 25,
            borderRadius: 10,
          }}
          onPress={async () => {
            const permission =
              await requestCameraPermission();

            if (!permission.granted) {
              Alert.alert(
                "Permission Denied",
                "Please allow camera access from device settings."
              );
            }
          }}
        >
          <Text
            style={{
              fontWeight: "700",
              fontSize: 16,
            }}
          >
            Allow Camera
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{ marginTop: 20 }}
          onPress={() => {
            setCameraMode(null);
            setShowPackageCamera(false);
          }}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 16,
            }}
          >
            Cancel
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#000",
      }}
    >

      {/* CAMERA */}

      <CameraView
        ref={cameraRef}
        style={{
          flex: 1,
        }}
        facing="back"
      />

      {/* TITLE */}

      <View
        style={{
          position: "absolute",
          top: 55,
          left: 20,
          right: 20,
          alignItems: "center",
        }}
      >
        <Text
          style={{
            color: "#FFFFFF",
            fontSize: 20,
            fontWeight: "700",
            textAlign: "center",
          }}
        >
          {activeCameraMode === "witness"
            ? "Capture Witness ID Proof"
            : activeCameraMode === "package"
              ? "Capture Package Evidence"
              : "Capture Sample Evidence"}
        </Text>
      </View>

      {/* CAPTURE BUTTON */}

      <View
        style={{
          position: "absolute",
          bottom: 40,
          left: 20,
          right: 20,
          alignItems: "center",
        }}
      >

        <TouchableOpacity
          style={{
            backgroundColor: "#FFFFFF",
            width: 75,
            height: 75,
            borderRadius: 40,
            justifyContent: "center",
            alignItems: "center",
            borderWidth: 5,
            borderColor: "#D0D5DD",
          }}
          onPress={async () => {

            if (!cameraRef.current) {
              Alert.alert(
                "Camera Error",
                "Camera is not ready yet."
              );
              return;
            }

            try {

              const photo =
                await cameraRef.current.takePictureAsync({
                  quality: 0.8,
                });

              if (!photo?.uri) {
                Alert.alert(
                  "Capture Failed",
                  "No photo was captured."
                );
                return;
              }

              console.log(
                "Photo captured:",
                photo.uri
              );

              /* WITNESS ID */

              if (activeCameraMode === "witness") {
  setWitnessIdPhoto(photo.uri);
  setCameraMode(null);
  setShowWitnessIdCamera(false);

  setTimeout(() => {
    scrollRef.current?.scrollTo({
      y: scrollPosition.current,
      animated: false,
    });
  }, 100);

  return;
}

          if (activeCameraMode === "package") {
  setPackagePhoto(photo.uri);
  setShowPackageCamera(false);
  setCameraMode(null);

  setTimeout(() => {
    scrollRef.current?.scrollTo({
      y: scrollPosition.current,
      animated: false,
    });
  }, 100);

  return;
}

              /* SAMPLE */

              if (activeCameraMode === "sample") {
  setSamplePhoto(photo.uri);
  setCameraMode(null);

  setTimeout(() => {
    scrollRef.current?.scrollTo({
      y: scrollPosition.current,
      animated: false,
    });
  }, 100);

  return;
}

            } catch (error) {

              console.log(
                "Camera capture error:",
                error
              );

              Alert.alert(
                "Capture Failed",
                "Unable to capture photo."
              );
            }
          }}
        >
          <Text style={{ fontSize: 30 }}>
            📸
          </Text>
        </TouchableOpacity>

        {/* CANCEL */}

        <TouchableOpacity
          style={{
            marginTop: 20,
          }}
          onPress={() => {
            setCameraMode(null);
            setShowPackageCamera(false);
            setShowWitnessIdCamera(false);
          }}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 16,
              fontWeight: "600",
            }}
          >
            Cancel
          </Text>
        </TouchableOpacity>

      </View>

    </View>
  );
}
  return (
    <ScrollView
  ref={scrollRef}
  style={styles.dashboard}
  contentContainerStyle={styles.content}
  onScroll={(event) => {
    scrollPosition.current =
      event.nativeEvent.contentOffset.y;
  }}
  scrollEventThrottle={16}
>
      <TouchableOpacity style={styles.previousButton} onPress={onPrevious}>
        <Text style={styles.previousButtonText}>← Previous</Text>
      </TouchableOpacity>

      <Text style={styles.historyHeading}>Create New Case</Text>

      <Text style={styles.testDescription}>
        Create a digital case record before starting field drug testing.
      </Text>

      {/* CASE INFORMATION */}

      <View style={styles.officerCard}>
        <Text style={styles.officerTitle}>Case Information</Text>

        <Text style={styles.detailLabel}>Case ID</Text>

        <Text style={styles.caseIdText}>{caseId}</Text>

        <TextInput
          style={styles.input}
          placeholder="Case Number / FIR Number"
          value={caseNumber}
          onChangeText={setCaseNumber}
        />

       {/* CASE TYPE DROPDOWN */}

<Text style={styles.inputLabel}>Case Type</Text>

<TouchableOpacity
  style={styles.dropdownButton}
  onPress={() =>
    setShowCaseTypeDropdown(!showCaseTypeDropdown)
  }
>
  <Text
    style={{
      color: caseType ? "#333" : "#888",
      fontSize: 15,
    }}
  >
    {caseType || "Select Case Type"}
  </Text>

  <Text style={styles.dropdownArrow}>
    {showCaseTypeDropdown ? "▲" : "▼"}
  </Text>
</TouchableOpacity>

{showCaseTypeDropdown && (
  <View style={styles.dropdownList}>

    <TouchableOpacity
      style={styles.dropdownOption}
      onPress={() => {
        setCaseType("Drug Seizure");
        setShowCaseTypeDropdown(false);
      }}
    >
      <Text style={styles.dropdownOptionText}>
        Drug Seizure
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.dropdownOption}
      onPress={() => {
        setCaseType("Search & Seizure");
        setShowCaseTypeDropdown(false);
      }}
    >
      <Text style={styles.dropdownOptionText}>
        Search & Seizure
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.dropdownOption}
      onPress={() => {
        setCaseType("Parcel / Courier Check");
        setShowCaseTypeDropdown(false);
      }}
    >
      <Text style={styles.dropdownOptionText}>
        Parcel / Courier Check
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.dropdownOption}
      onPress={() => {
        setCaseType("Vehicle Check");
        setShowCaseTypeDropdown(false);
      }}
    >
      <Text style={styles.dropdownOptionText}>
        Vehicle Check
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.dropdownOption}
      onPress={() => {
        setCaseType("Border / Checkpost Seizure");
        setShowCaseTypeDropdown(false);
      }}
    >
      <Text style={styles.dropdownOptionText}>
        Border / Checkpost Seizure
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.dropdownOption}
      onPress={() => {
        setCaseType("Other");
        setShowCaseTypeDropdown(false);
      }}
    >
      <Text style={styles.dropdownOptionText}>
        Other
      </Text>
    </TouchableOpacity>

  </View>
)}

        <TextInput
          style={styles.input}
          placeholder="Case Description"
          value={description}
          onChangeText={setDescription}
          multiline
        />
      </View>

      {/* OFFICER DETAILS */}

      <View style={styles.officerCard}>
        <Text style={styles.officerTitle}>Officer Details</Text>

        <View style={styles.readOnlyBox}>
          <Text style={styles.readOnlyText}>{officer.name}</Text>
        </View>

        <View style={styles.readOnlyBox}>
          <Text style={styles.readOnlyText}>{officer.id}</Text>
        </View>

        <View style={styles.readOnlyBox}>
          <Text style={styles.readOnlyText}>{officer.department}</Text>
        </View>
      </View>

      {/* DATE & LOCATION */}

      <View style={styles.officerCard}>
        <Text style={styles.officerTitle}>Case Details</Text>

        {/* DATE */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Case Date</Text>

          <View style={styles.readOnlyBox}>
            <Text style={styles.readOnlyText}>
              {caseDate.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </Text>
          </View>
        </View>

        {/* LOCATION */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Case Location</Text>

          <View style={styles.gpsBox}>
            <Text style={styles.gpsIcon}>📍</Text>

            <View style={{ flex: 1 }}>
              <Text style={styles.gpsTitle}>
                {caseLocation || "Fetching current location..."}
              </Text>

              {latitude !== null && longitude !== null && (
                <Text style={styles.gpsCoordinates}>
                  {latitude.toFixed(6)}, {longitude.toFixed(6)}
                </Text>
              )}
            </View>

            <Text style={styles.gpsStatus}>GPS</Text>
          </View>
        </View>
      </View>

      {/* WITNESSES */}

<View style={styles.officerCard}>
  <Text style={styles.officerTitle}>Witnesses</Text>

  {/* WITNESS NAME */}
  <TextInput
    style={styles.input}
    placeholder="Witness Name"
    value={witnessName}
    onChangeText={setWitnessName}
  />

 {/* WITNESS ID PROOF */}

<Text style={styles.inputLabel}>
  Witness ID Proof
</Text>

<TouchableOpacity
  style={styles.dropdownButton}
  onPress={() => {
    setShowWitnessIdTypes((prev) => !prev);
  }}
>
  <Text
    style={{
      color: witnessIdType ? "#333" : "#888",
      fontSize: 15,
    }}
  >
    {witnessIdType || "Select Government ID Proof"}
  </Text>

  <Text style={styles.dropdownArrow}>
    {showWitnessIdTypes ? "▲" : "▼"}
  </Text>
</TouchableOpacity>

{/* GOVERNMENT ID OPTIONS */}

{showWitnessIdTypes ? (
  <View style={styles.dropdownList}>
    <TouchableOpacity
      style={styles.dropdownOption}
      onPress={() => {
        setWitnessIdType("Aadhaar Card");
        setShowWitnessIdTypes(false);
        setWitnessIdProof("");
      }}
    >
      <Text style={styles.dropdownOptionText}>
        Aadhaar Card
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.dropdownOption}
      onPress={() => {
        setWitnessIdType("Voter ID");
        setShowWitnessIdTypes(false);
        setWitnessIdProof("");
      }}
    >
      <Text style={styles.dropdownOptionText}>
        Voter ID
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.dropdownOption}
      onPress={() => {
        setWitnessIdType("Driving Licence");
        setShowWitnessIdTypes(false);
        setWitnessIdProof("");
      }}
    >
      <Text style={styles.dropdownOptionText}>
        Driving Licence
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.dropdownOption}
      onPress={() => {
        setWitnessIdType("Passport");
        setShowWitnessIdTypes(false);
        setWitnessIdProof("");
      }}
    >
      <Text style={styles.dropdownOptionText}>
        Passport
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.dropdownOption}
      onPress={() => {
        setWitnessIdType("PAN Card");
        setShowWitnessIdTypes(false);
        setWitnessIdProof("");
      }}
    >
      <Text style={styles.dropdownOptionText}>
        PAN Card
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.dropdownOption}
      onPress={() => {
        setWitnessIdType("Other Government ID");
        setShowWitnessIdTypes(false);
        setWitnessIdProof("");
      }}
    >
      <Text style={styles.dropdownOptionText}>
        Other Government ID
      </Text>
    </TouchableOpacity>
  </View>
) : null}

{/* ID NUMBER */}

{witnessIdType ? (
  <>
    <Text style={styles.inputLabel}>
      {witnessIdType} Number
    </Text>

    <TextInput
      style={styles.input}
      placeholder={`Enter ${witnessIdType} Number`}
      value={witnessIdProof}
      onChangeText={setWitnessIdProof}
    />
  </>
) : null}

{/* CAPTURE ID PROOF */}

<TouchableOpacity
  style={styles.evidenceButton}
  onPress={async () => {
    console.log("Witness camera button pressed");

    if (!witnessIdType) {
      Alert.alert(
        "Select ID Proof",
        "Please select a government ID first."
      );
      return;
    }

    if (!witnessIdProof.trim()) {
      Alert.alert(
        "Enter ID Number",
        "Please enter the ID number first."
      );
      return;
    }

    try {
      let permission = cameraPermission;

      if (!permission?.granted) {
        permission = await requestCameraPermission();
      }

      console.log("Camera permission:", permission);

      if (!permission?.granted) {
        Alert.alert(
          "Camera Permission Required",
          "Please allow camera access in your device settings."
        );
        return;
      }

      // Close all other camera modes
      setShowPackageCamera(false);
      setShowWitnessIdCamera(false);

      // Open witness camera
      setCameraMode("witness");

    } catch (error) {
      console.log("Permission error:", error);

      Alert.alert(
        "Camera Error",
        "Unable to access the camera."
      );
    }
  }}
>
  <Text style={styles.evidenceButtonText}>
    📷 Capture {witnessIdType} Proof
  </Text>
</TouchableOpacity>

{witnessIdPhoto ? (
  <View style={{ marginTop: 10 }}>
    <Text style={styles.inputLabel}>
      Captured ID Preview
    </Text>

    <Image
      source={{ uri: witnessIdPhoto }}
      style={styles.evidencePreview}
    />
  </View>
) : null}

  {/* WITNESS CONTACT */}
  <TextInput
    style={styles.input}
    placeholder="Contact"
    value={witnessContact}
    onChangeText={setWitnessContact}
    keyboardType="phone-pad"
  />
{/* ADD WITNESS BUTTON */}
<TouchableOpacity
  style={styles.addWitnessButton}
  onPress={() => {
    // Validate all required fields
    if (
      !witnessName.trim() ||
      !witnessIdType ||
      !witnessIdProof.trim() ||
      !witnessContact.trim()
    ) {
      Alert.alert(
        "Missing Details",
        "Please enter Witness Name, select ID Proof, enter ID Number and Contact."
      );
      return;
    }

    // Create new witness
    const newWitness = {
      name: witnessName.trim(),
      idProofType: witnessIdType,
      idProof: witnessIdProof.trim(),
      idProofPhoto: witnessIdPhoto,
      contact: witnessContact.trim(),
    };

    // Add witness to list
    setWitnesses((prevWitnesses) => [
      ...prevWitnesses,
      newWitness,
    ]);

    // Clear form for adding another witness
    setWitnessName("");
    setWitnessIdType("");
    setWitnessIdProof("");
    setWitnessContact("");
    setWitnessIdPhoto(null);
    setShowWitnessIdTypes(false);

    Alert.alert(
      "Witness Added",
      `${newWitness.name} has been added successfully.`
    );
  }}
>
  <Text style={styles.addWitnessButtonText}>
    + Add Witness
  </Text>
</TouchableOpacity>

  {/* ADDED WITNESSES */}
  {witnesses.length > 0 && (
    <View style={{ marginTop: 15 }}>
      <Text style={styles.inputLabel}>Added Witnesses</Text>

     {witnesses.map((witness, index) => (
  <View key={`${witness.idProof}-${index}`} style={styles.witnessCard}>
    <Text style={styles.witnessNumber}>
      Witness {index + 1}
    </Text>

    <Text style={styles.witnessDetail}>
      Name: {witness.name}
    </Text>

    <Text style={styles.witnessDetail}>
      ID Type: {witness.idProofType}
    </Text>

    <Text style={styles.witnessDetail}>
      ID Number: {witness.idProof}
    </Text>

    <Text style={styles.witnessDetail}>
      Contact: {witness.contact}
    </Text>

    <Text style={styles.witnessDetail}>
      ID Photo: {witness.idProofPhoto ? "Captured ✓" : "Not Captured"}
    </Text>
  </View>
))}
    </View>
  )}
</View>

 {/* KIT IDENTIFICATION */}

<View style={styles.officerCard}>
  <Text style={styles.officerTitle}>Kit Identification</Text>

  <Text style={styles.inputLabel}>Detection Kit Type</Text>

  <TouchableOpacity
    style={styles.dropdownButton}
    onPress={() => {
      setShowKitTypes((prev) => !prev);
      setShowKitList(false);
    }}
  >
    <Text
      style={{
        color: kitType ? "#333" : "#888",
        fontSize: 15,
      }}
    >
      {kitType || "Select Detection Kit Type"}
    </Text>

    <Text style={styles.dropdownArrow}>
      {showKitTypes ? "▲" : "▼"}
    </Text>
  </TouchableOpacity>

  {/* KIT TYPE OPTIONS */}
  {showKitTypes ? (
    <View style={styles.dropdownList}>
      <TouchableOpacity
        style={styles.dropdownOption}
        onPress={() => {
          setKitType("Standard Narcotic Drug Detection Kit");
          setSelectedKit(null);
          setKitSerialNo("");
          setKitBatchNo("");
          setKitExpiryDate("");
          setShowKitTypes(false);
        }}
      >
        <Text style={styles.dropdownOptionText}>
          Standard Narcotic Drug Detection Kit
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.dropdownOption}
        onPress={() => {
          setKitType("Precursor Chemical Detection Kit");
          setSelectedKit(null);
          setKitSerialNo("");
          setKitBatchNo("");
          setKitExpiryDate("");
          setShowKitTypes(false);
        }}
      >
        <Text style={styles.dropdownOptionText}>
          Precursor Chemical Detection Kit
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.dropdownOption}
        onPress={() => {
          setKitType("Ketamine Detection Kit");
          setSelectedKit(null);
          setKitSerialNo("");
          setKitBatchNo("");
          setKitExpiryDate("");
          setShowKitTypes(false);
        }}
      >
        <Text style={styles.dropdownOptionText}>
          Ketamine Detection Kit
        </Text>
      </TouchableOpacity>
    </View>
  ) : null}

  {/* SELECT KIT */}
  {kitType ? (
    <>
      <Text style={styles.inputLabel}>Select Kit</Text>

      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={() => {
          setShowKitList((prev) => !prev);
          setShowKitTypes(false);
        }}
      >
        <Text
          style={{
            color: selectedKit ? "#333" : "#888",
            fontSize: 15,
          }}
        >
          {selectedKit
            ? `${selectedKit.id} - ${selectedKit.serialNo}`
            : "Select Kit"}
        </Text>

        <Text style={styles.dropdownArrow}>
          {showKitList ? "▲" : "▼"}
        </Text>
      </TouchableOpacity>

      {/* ACTUAL KIT OPTIONS */}
      {showKitList ? (
        <View style={styles.dropdownList}>
          {adminKits
            .filter((kit) => kit.type === kitType)
            .map((kit) => (
              <TouchableOpacity
                key={kit.id}
                style={styles.dropdownOption}
                onPress={() => {
                  setSelectedKit(kit);
                  setKitSerialNo(kit.serialNo);
                  setKitBatchNo(kit.batchNo);
                  setKitExpiryDate(kit.expiryDate);
                  setShowKitList(false);
                }}
              >
                <Text style={styles.dropdownOptionText}>
                  {kit.id}
                </Text>

                <Text style={styles.dropdownSubItem}>
                  Serial: {kit.serialNo}
                </Text>

                <Text style={styles.dropdownSubItem}>
                  Status: {kit.status}
                </Text>
              </TouchableOpacity>
            ))}
        </View>
      ) : null}
    </>
  ) : null}

  {/* AUTO-FILLED KIT DETAILS */}

  {selectedKit ? (
    <>
      <Text style={styles.inputLabel}>Kit Serial No.</Text>

      <TextInput
        style={[
          styles.input,
          { backgroundColor: "#F2F4F7" },
        ]}
        value={kitSerialNo}
        editable={false}
      />

      <Text style={styles.inputLabel}>Batch No.</Text>

      <TextInput
        style={[
          styles.input,
          { backgroundColor: "#F2F4F7" },
        ]}
        value={kitBatchNo}
        editable={false}
      />

      <Text style={styles.inputLabel}>Expiry Date</Text>

      <TextInput
        style={[
          styles.input,
          { backgroundColor: "#F2F4F7" },
        ]}
        value={kitExpiryDate}
        editable={false}
      />

      <View
        style={{
          backgroundColor:
            selectedKit.status === "Valid"
              ? "#ECFDF3"
              : selectedKit.status === "Expiring Soon"
              ? "#FFFAEB"
              : "#FEF3F2",
          padding: 12,
          borderRadius: 10,
          marginTop: 4,
          marginBottom: 10,
        }}
      >
        <Text
          style={{
            fontWeight: "700",
            color:
              selectedKit.status === "Valid"
                ? "#027A48"
                : selectedKit.status === "Expiring Soon"
                ? "#B54708"
                : "#B42318",
          }}
        >
          Kit Status: {selectedKit.status}
        </Text>
      </View>
    </>
  ) : null}
</View>
      {/* ================= PACKAGE & SAMPLE DETAILS ================= */}

<View style={styles.officerCard}>
  <Text style={styles.officerTitle}>Seized Material Details</Text>

  {/* NUMBER OF PACKAGES */}
  <TextInput
    style={styles.input}
    placeholder="Number of Packages"
    value={packageCount}
    onChangeText={(text) => {
      setPackageCount(text);

      const count = Number(text) || 0;

      setPackageDetails(
        Array.from({ length: count }, (_, index) => ({
          id:
            packageDetails[index]?.id ||
            `${caseId}-PKG-${String(index + 1).padStart(3, "0")}`,
          description:
            packageDetails[index]?.description || "",
          weight:
            packageDetails[index]?.weight || "",
        }))
      );
    }}
    keyboardType="numeric"
  />

  {/* PACKAGE DETAILS */}
  {packageDetails.map((pkg, index) => (
    <View key={pkg.id} style={styles.adminCaseCard}>

      <Text style={styles.adminCaseId}>
        Package {index + 1}
      </Text>

      {/* AUTO GENERATED PACKAGE ID */}
      <TextInput
        style={styles.input}
        value={pkg.id}
        editable={false}
        placeholder="Package ID"
      />

      {/* DESCRIPTION */}
      <TextInput
        style={styles.input}
        placeholder="Package Description"
        value={pkg.description}
        onChangeText={(text) => {
          setPackageDetails((prev) =>
            prev.map((item, i) =>
              i === index
                ? { ...item, description: text }
                : item
            )
          );
        }}
      />

      {/* APPROX WEIGHT */}
      <TextInput
        style={styles.input}
        placeholder="Approx. Weight (e.g. 250 g)"
        value={pkg.weight}
        onChangeText={(text) => {
          setPackageDetails((prev) =>
            prev.map((item, i) =>
              i === index
                ? { ...item, weight: text }
                : item
            )
          );
        }}
      />
    </View>
  ))}

  {/* PACKAGE EVIDENCE */}
  <TouchableOpacity
    style={styles.evidenceButton}
    onPress={async () => {
      if (!cameraPermission?.granted) {
        const permission = await requestCameraPermission();

        if (!permission.granted) {
          Alert.alert(
            "Camera Permission Required",
            "Please allow camera access."
          );
          return;
        }
      }

     setShowPackageCamera(true);
setCameraMode(null);
    }}
  >
    <Text style={styles.evidenceButtonText}>
      📷 Capture Package Evidence
    </Text>
  </TouchableOpacity>

  {packagePhoto && (
    <Image
      source={{ uri: packagePhoto }}
      style={styles.evidencePreview}
    />
  )}

  {/* ================= SAMPLES ================= */}

  <Text
    style={[
      styles.officerTitle,
      { marginTop: 20 },
    ]}
  >
    Seized Sample Details
  </Text>

  {/* NUMBER OF SAMPLES */}
  <TextInput
    style={styles.input}
    placeholder="Number of Samples"
    value={sampleCount}
    onChangeText={(text) => {
      setSampleCount(text);

      const count = Number(text) || 0;

    setSampleDetails(
  Array.from({ length: count }, (_, index) => ({
    id:
      sampleDetails[index]?.id ||
      `${caseId}-SMP-${String(index + 1).padStart(3, "0")}`,
    description:
      sampleDetails[index]?.description || "",
    weight:
      sampleDetails[index]?.weight || "",
    packageId:
      sampleDetails[index]?.packageId || "",
  }))
);
    }}
    keyboardType="numeric"
  />

  {/* SAMPLE DETAILS */}
  {sampleDetails.map((sample, index) => (
    <View key={sample.id} style={styles.adminCaseCard}>

      <Text style={styles.adminCaseId}>
        Sample {index + 1}
      </Text>

      {/* AUTO GENERATED SAMPLE ID */}
      <TextInput
        style={styles.input}
        value={sample.id}
        editable={false}
        placeholder="Sample ID"
      />

      {/* DESCRIPTION */}
      <TextInput
        style={styles.input}
        placeholder="Sample Description"
        value={sample.description}
        onChangeText={(text) => {
          setSampleDetails((prev) =>
            prev.map((item, i) =>
              i === index
                ? { ...item, description: text }
                : item
            )
          );
        }}
      />
{/* APPROX WEIGHT */}
<TextInput
  style={styles.input}
  placeholder="Approx. Weight (e.g. 10 g)"
  value={sample.weight}
  onChangeText={(text) => {
    setSampleDetails((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, weight: text }
          : item
      )
    );
  }}
/>

{/* BELONGS TO PACKAGE */}

<Text style={styles.detailLabel}>
  Belongs to Package
</Text>

<TouchableOpacity
  style={styles.dropdownButton}
  onPress={() => {
    if (packageDetails.length === 0) {
      Alert.alert(
        "No Packages",
        "Please enter the Number of Packages first."
      );
      return;
    }

    setOpenSamplePackageIndex(
      openSamplePackageIndex === index ? null : index
    );
  }}
>
  <Text
    style={{
      color: sample.packageId ? "#333" : "#888",
      fontSize: 15,
    }}
  >
    {sample.packageId || "Select Package"}
  </Text>

  <Text style={styles.dropdownArrow}>
    {openSamplePackageIndex === index ? "▲" : "▼"}
  </Text>
</TouchableOpacity>

{openSamplePackageIndex === index && (
  <View style={styles.dropdownList}>
    {packageDetails.map((pkg) => (
      <TouchableOpacity
        key={pkg.id}
        style={styles.dropdownOption}
        onPress={() => {
          setSampleDetails((prev) =>
            prev.map((item, i) =>
              i === index
                ? {
                    ...item,
                    packageId: pkg.id,
                  }
                : item
            )
          );

          setOpenSamplePackageIndex(null);
        }}
      >
        <Text style={styles.dropdownOptionText}>
          {pkg.id}
        </Text>

        <Text style={styles.dropdownSubItem}>
          {pkg.description || "Package"}
        </Text>

        <Text style={styles.dropdownSubItem}>
          Weight: {pkg.weight || "Not specified"}
        </Text>
      </TouchableOpacity>
    ))}
  </View>
)}

</View>
))}

  {/* SAMPLE EVIDENCE */}
 <TouchableOpacity
  style={styles.evidenceButton}
  onPress={async () => {
    if (!cameraPermission?.granted) {
      const permission =
        await requestCameraPermission();

      if (!permission.granted) {
        Alert.alert(
          "Camera Permission Required",
          "Please allow camera access."
        );
        return;
      }
    }

    setCameraMode("sample");
  }}
>
    <Text style={styles.evidenceButtonText}>
      📷 Capture Sample Evidence
    </Text>
  </TouchableOpacity>

  {samplePhoto && (
    <Image
      source={{ uri: samplePhoto }}
      style={styles.evidencePreview}
    />
  )}
</View>
{/* SAVE CASE */}

<TouchableOpacity
  style={[
    styles.saveCaseButton,
    caseCreated && { backgroundColor: "#12B76A" },
  ]}
  onPress={() => {
    if (caseCreated) return;
    createCase();
  }}
>
  <Text style={styles.saveCaseText}>
    {caseCreated ? "✓ Case Created" : "✓ Create Case"}
  </Text>
</TouchableOpacity>

      <View style={styles.notice}>
        <Text style={styles.noticeText}>
          Case information will be linked with all subsequent field drug tests
          and digital evidence.
        </Text>
      </View>
    </ScrollView>
  );
}

/* =====================================================
   NEW DRUG TEST
===================================================== */

function NewDrugTest({
  onPrevious,
  cases,
  officer,
}: {
  onPrevious: () => void;
  cases: any[];
  officer: {
    name: string;
    id: string;
    department: string;
  };
}) {
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [showCases, setShowCases] = useState(false);

  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [showPackages, setShowPackages] = useState(false);

  const [selectedSample, setSelectedSample] = useState<any>(null);
  const [showSamples, setShowSamples] = useState(false);

  const availablePackages = selectedCase?.packages || [];

  const availableSamples = selectedPackage
    ? (selectedCase?.samples || []).filter(
        (sample: any) => sample.packageId === selectedPackage.id
      )
    : [];

  const [permission, requestPermission] = useCameraPermissions();

  const cameraRef = useRef<CameraView>(null);

  const [showCamera, setShowCamera] = useState(false);
const [showReferenceCamera, setShowReferenceCamera] = useState(false);
const [referenceCardPhoto, setReferenceCardPhoto] = useState<string | null>(null);

const referenceCameraRef = useRef<CameraView>(null);
  // ============================
  // 3 PHOTO SYSTEM
  // ============================
  const [photos, setPhotos] = useState<
    {
      uri: string;
      lighting: string;
    }[]
  >([]);

  const lightingModes = [
    "Natural Daylight",
    "Indoor White Light",
    "Low / Poor Light",
  ];

  const currentPhotoNumber = photos.length + 1;

  const [analysing, setAnalysing] = useState(false);

  const [result, setResult] = useState<string | null>(null);

  const [confidence, setConfidence] = useState(0);

  const [officerName] = useState(officer.name);
  const [officerId] = useState(officer.id);
  const [department] = useState(officer.department);
  const [contactNumber, setContactNumber] = useState("");

  const [testId] = useState(
    "DST-" + Math.floor(100000 + Math.random() * 900000)
  );

  const [testDateTime] = useState(new Date());

  const [location, setLocation] = useState("Fetching location...");

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocation("GPS not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        setLocation(
          `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
        );
      },
      () => {
        setLocation("Unable to get location");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, []);

  // ============================
  // OPEN CAMERA
  // ============================
  const openCamera = async () => {
    try {
      if (photos.length >= 3) {
        alert("All 3 photos have already been captured.");
        return;
      }

      if (!permission?.granted) {
        const response = await requestPermission();

        if (!response.granted) {
          alert("Camera permission is required.");
          return;
        }
      }

      setShowCamera(true);
    } catch {
      alert("Unable to access camera.");
    }
  };

  // ============================
  // CAPTURE PHOTO
  // ============================
  const capturePhoto = async () => {
    if (!cameraRef.current) {
      return;
    }

    try {
      const photo = await cameraRef.current.takePictureAsync();

      if (photo?.uri) {
        const lighting = lightingModes[photos.length];

        setPhotos((previousPhotos) => [
          ...previousPhotos,
          {
            uri: photo.uri,
            lighting,
          },
        ]);

        // Reset previous analysis if a new photo is added
        setResult(null);
        setConfidence(0);

        setShowCamera(false);
      }
    } catch {
      alert("Unable to capture photo.");
    }
  };

  // ============================
  // RETAKE PHOTO
  // ============================
  const retakePhoto = (index: number) => {
    setPhotos((previousPhotos) =>
      previousPhotos.filter((_, photoIndex) => photoIndex !== index)
    );

    setResult(null);
    setConfidence(0);

    // Open camera again
    setTimeout(() => {
      openCamera();
    }, 100);
  };

  // ============================
  // ANALYSE TEST
  // ============================
  const analyseTest = () => {
    if (photos.length < 3) {
      alert(
        "Please capture all 3 photos in the required lighting conditions before analysis."
      );
      return;
    }

    setAnalysing(true);
    setResult(null);
    setConfidence(0);

    setTimeout(() => {
      setAnalysing(false);
      setResult("INCONCLUSIVE");
      setConfidence(87);
    }, 2000);
  };
// -----------------------------------------
// REFERENCE CARD CAMERA
// -----------------------------------------
if (showReferenceCamera) {
  return (
    <View style={styles.cameraScreen}>
      <CameraView
        ref={referenceCameraRef}
        style={styles.camera}
        facing="back"
      />

      <View
        style={{
          position: "absolute",
          top: 50,
          left: 20,
          right: 20,
          alignItems: "center",
        }}
      >
        <Text
          style={{
            color: "#FFFFFF",
            fontSize: 20,
            fontWeight: "700",
          }}
        >
          Capture Reference Colour Card
        </Text>

        <Text
          style={{
            color: "#FFFFFF",
            fontSize: 13,
            textAlign: "center",
            marginTop: 8,
          }}
        >
          Keep the complete reference card inside the frame
        </Text>
      </View>

      <View
        style={{
          position: "absolute",
          bottom: 40,
          left: 20,
          right: 20,
          alignItems: "center",
        }}
      >
        <TouchableOpacity
          style={{
            backgroundColor: "#FFFFFF",
            width: 75,
            height: 75,
            borderRadius: 40,
            justifyContent: "center",
            alignItems: "center",
            borderWidth: 5,
            borderColor: "#D0D5DD",
          }}
          onPress={async () => {
            if (!referenceCameraRef.current) {
              alert("Camera is not ready.");
              return;
            }

            try {
              const photo =
                await referenceCameraRef.current.takePictureAsync();

              if (photo?.uri) {
                setReferenceCardPhoto(photo.uri);
                setShowReferenceCamera(false);
              }
            } catch {
              alert("Unable to capture reference card.");
            }
          }}
        >
          <Text style={{ fontSize: 30 }}>📸</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{ marginTop: 20 }}
          onPress={() => setShowReferenceCamera(false)}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 16,
              fontWeight: "600",
            }}
          >
            Cancel
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
  // -----------------------------------------
  // CAMERA SCREEN
  // -----------------------------------------
  if (showCamera) {
    const lighting = lightingModes[photos.length];

    return (
      <View style={styles.cameraScreen}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="back"
        />

        {/* CAMERA INFORMATION */}
        <View
          style={{
            position: "absolute",
            top: 50,
            left: 20,
            right: 20,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 20,
              fontWeight: "700",
              textAlign: "center",
            }}
          >
            Capture Photo {photos.length + 1} of 3
          </Text>

          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 16,
              fontWeight: "600",
              marginTop: 8,
              textAlign: "center",
            }}
          >
            {lighting}
          </Text>

          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 13,
              marginTop: 8,
              textAlign: "center",
            }}
          >
            Keep the test reaction and reference colour card
            visible in the same frame.
          </Text>
        </View>

        <View style={styles.cameraControls}>
          <TouchableOpacity
            style={styles.capturePhotoButton}
            onPress={capturePhoto}
          >
            <Text style={styles.capturePhotoText}>
              📷 Capture Photo
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.closeCameraButton}
            onPress={() => setShowCamera(false)}
          >
            <Text style={styles.closeCameraText}>
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.dashboard}
      contentContainerStyle={styles.content}
    >
      {/* PREVIOUS BUTTON */}
      <TouchableOpacity
        style={styles.previousButton}
        onPress={onPrevious}
      >
        <Text style={styles.previousButtonText}>
          ← Previous
        </Text>
      </TouchableOpacity>

      {/* SELECT CASE */}
      <View style={styles.officerCard}>
        <Text style={styles.officerTitle}>
          Select Case
        </Text>

        <TouchableOpacity
          style={styles.dropdownButton}
          onPress={() => setShowCases(!showCases)}
        >
          <Text
            style={{
              color: selectedCase ? "#333" : "#888",
              fontSize: 15,
            }}
          >
            {selectedCase
              ? selectedCase.id
              : "Select a Case"}
          </Text>

          <Text style={styles.dropdownArrow}>
            {showCases ? "▲" : "▼"}
          </Text>
        </TouchableOpacity>

        {showCases && (
          <View style={styles.dropdownList}>
            {cases.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.dropdownOption}
                onPress={() => {
                  setSelectedCase(item);
                  setSelectedPackage(null);
                  setSelectedSample(null);
                  setShowCases(false);
                }}
              >
                <Text style={styles.dropdownOptionText}>
                  {item.id}
                </Text>

                <Text
                  style={{
                    fontSize: 12,
                    color: "#666",
                    marginTop: 3,
                  }}
                >
                  {item.caseType} • {item.caseNumber}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* SELECTED CASE DETAILS */}
        {selectedCase && (
          <View style={styles.selectedCaseCard}>
            <Text style={styles.selectedCaseTitle}>
              Case Details
            </Text>

            <Text style={styles.caseDetailText}>
              Case ID: {selectedCase.id}
            </Text>

            <Text style={styles.caseDetailText}>
              Case Number: {selectedCase.caseNumber}
            </Text>

            <Text style={styles.caseDetailText}>
              Case Type: {selectedCase.caseType}
            </Text>

            <Text style={styles.caseDetailText}>
              Description: {selectedCase.description}
            </Text>

            <Text style={styles.caseDetailText}>
              Location: {selectedCase.location}
            </Text>

            <Text style={styles.caseDetailText}>
              Case Date: {selectedCase.date}
            </Text>
          </View>
        )}
      </View>

      {/* SELECT PACKAGE */}
      {selectedCase && (
        <View style={styles.officerCard}>
          <Text style={styles.officerTitle}>
            Select Seized Package
          </Text>

          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() =>
              setShowPackages(!showPackages)
            }
          >
            <Text
              style={{
                color: selectedPackage ? "#333" : "#888",
                fontSize: 15,
              }}
            >
              {selectedPackage
                ? selectedPackage.id
                : "Select a Package"}
            </Text>

            <Text style={styles.dropdownArrow}>
              {showPackages ? "▲" : "▼"}
            </Text>
          </TouchableOpacity>

          {showPackages && (
            <View style={styles.dropdownList}>
              {availablePackages.length === 0 ? (
                <Text style={styles.dropdownOptionText}>
                  No packages found for this case.
                </Text>
              ) : (
                availablePackages.map((pkg: any) => (
                  <TouchableOpacity
                    key={pkg.id}
                    style={styles.dropdownOption}
                    onPress={() => {
                      setSelectedPackage(pkg);
                      setSelectedSample(null);
                      setShowPackages(false);
                    }}
                  >
                    <Text style={styles.dropdownOptionText}>
                      {pkg.id}
                    </Text>

                    <Text
                      style={{
                        fontSize: 12,
                        color: "#666",
                        marginTop: 3,
                      }}
                    >
                      {pkg.description || "No description"} •{" "}
                      {pkg.weight || "Weight not recorded"}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}

          {selectedPackage && (
            <View style={styles.selectedCaseCard}>
              <Text style={styles.selectedCaseTitle}>
                Package Details
              </Text>

              <Text style={styles.caseDetailText}>
                Package ID: {selectedPackage.id}
              </Text>

              <Text style={styles.caseDetailText}>
                Description:{" "}
                {selectedPackage.description ||
                  "Not available"}
              </Text>

              <Text style={styles.caseDetailText}>
                Approx. Weight:{" "}
                {selectedPackage.weight ||
                  "Not available"}
              </Text>
            </View>
          )}
        </View>
      )}

      {/* SELECT SAMPLE */}
      {selectedPackage && (
        <View style={styles.officerCard}>
          <Text style={styles.officerTitle}>
            Select Sample
          </Text>

          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() =>
              setShowSamples(!showSamples)
            }
          >
            <Text
              style={{
                color: selectedSample ? "#333" : "#888",
                fontSize: 15,
              }}
            >
              {selectedSample
                ? selectedSample.id
                : "Select a Sample"}
            </Text>

            <Text style={styles.dropdownArrow}>
              {showSamples ? "▲" : "▼"}
            </Text>
          </TouchableOpacity>

          {showSamples && (
            <View style={styles.dropdownList}>
              {availableSamples.length === 0 ? (
                <Text style={styles.dropdownOptionText}>
                  No samples linked to this package.
                </Text>
              ) : (
                availableSamples.map((sample: any) => (
                  <TouchableOpacity
                    key={sample.id}
                    style={styles.dropdownOption}
                    onPress={() => {
                      setSelectedSample(sample);
                      setShowSamples(false);
                    }}
                  >
                    <Text style={styles.dropdownOptionText}>
                      {sample.id}
                    </Text>

                    <Text
                      style={{
                        fontSize: 12,
                        color: "#666",
                        marginTop: 3,
                      }}
                    >
                      {sample.description ||
                        "No description"}{" "}
                      •{" "}
                      {sample.weight ||
                        "Weight not recorded"}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}

          {/* SELECTED SAMPLE */}
          {selectedSample && (
            <View style={styles.selectedCaseCard}>
              <Text style={styles.selectedCaseTitle}>
                Sample Details
              </Text>

              <Text style={styles.caseDetailText}>
                Sample ID: {selectedSample.id}
              </Text>

              <Text style={styles.caseDetailText}>
                Description:{" "}
                {selectedSample.description ||
                  "Not available"}
              </Text>

              <Text style={styles.caseDetailText}>
                Approx. Weight:{" "}
                {selectedSample.weight ||
                  "Not available"}
              </Text>

              <Text style={styles.caseDetailText}>
                Lab Status:{" "}
                {selectedSample.labStatus ||
                  "Not available"}
              </Text>
            </View>
          )}
        </View>
      )}

      <Text style={styles.historyHeading}>
        New Drug Test
      </Text>

      <Text style={styles.testDescription}>
        Create a new digital record for the field test.
      </Text>

      {/* TEST INFORMATION */}
      <View style={styles.infoCard}>
        <Text style={styles.infoHeading}>
          Test Information
        </Text>

        <InfoRow
          label="Test ID"
          value={testId}
        />

        <InfoRow
          label="Officer ID"
          value={officerId || "Not entered"}
        />

        <InfoRow
          label="Date & Time"
          value={testDateTime.toLocaleString()}
        />

        <InfoRow
          label="Location"
          value={location}
        />
      </View>

      {/* ============================
          CAPTURE TEST IMAGE
      ============================ */}
      <View style={styles.captureCard}>
        <Text style={styles.cameraIcon}>
          📷
        </Text>

        <Text style={styles.captureTitle}>
          Capture Test Images
        </Text>

        <Text style={styles.captureText}>
          Capture 3 photos of the field test kit and
          reference colour card under different lighting
          conditions.
        </Text>

        {/* LIGHTING INSTRUCTIONS */}
        <View
          style={{
            backgroundColor: "#F2F4F7",
            padding: 12,
            borderRadius: 10,
            marginTop: 12,
            marginBottom: 15,
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: "700",
              color: "#344054",
              marginBottom: 8,
            }}
          >
            📋 Required Lighting Conditions
          </Text>

          <Text
            style={{
              fontSize: 13,
              color: "#475467",
              marginBottom: 5,
            }}
          >
            1. ☀️ Natural Daylight — Avoid direct harsh
            sunlight.
          </Text>

          <Text
            style={{
              fontSize: 13,
              color: "#475467",
              marginBottom: 5,
            }}
          >
            2. 💡 Indoor White Light — Avoid coloured
            lighting.
          </Text>

          <Text
            style={{
              fontSize: 13,
              color: "#475467",
            }}
          >
            3. 🌙 Low / Poor Light — Simulate difficult
            field conditions.
          </Text>
        </View>

        <Text
          style={{
            fontSize: 12,
            color: "#667085",
            textAlign: "center",
            marginBottom: 12,
          }}
        >
          Keep the test reaction and reference colour
          card in the same frame for all 3 photos.
          Avoid flash, glare and shadows.
        </Text>

        {/* CAPTURE BUTTON */}
        {photos.length < 3 && (
          <TouchableOpacity
            style={styles.captureButton}
            onPress={openCamera}
          >
            <Text style={styles.captureButtonText}>
              📷 Capture Photo {photos.length + 1} of 3
            </Text>
          </TouchableOpacity>
        )}

        {/* PHOTO PREVIEWS */}
        {photos.length > 0 && (
          <View style={styles.previewContainer}>
            <Text style={styles.previewLabel}>
              Captured Test Images
            </Text>

            {photos.map((photo, index) => (
              <View
                key={`${photo.uri}-${index}`}
                style={{
                  marginBottom: 18,
                  borderWidth: 1,
                  borderColor: "#D0D5DD",
                  borderRadius: 10,
                  padding: 10,
                }}
              >
                <Text
                  style={{
                    fontWeight: "700",
                    fontSize: 14,
                    marginBottom: 8,
                    color: "#344054",
                  }}
                >
                  Photo {index + 1} — {photo.lighting}
                </Text>

                <Image
                  source={{ uri: photo.uri }}
                  style={styles.previewImage}
                />

                <View style={styles.successBox}>
                  <Text style={styles.successText}>
                    ✓ Photo Captured Successfully
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.retakeButton}
                  onPress={() => retakePhoto(index)}
                >
                  <Text style={styles.retakeText}>
                    Retake Photo
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* STATUS */}
        <Text
          style={{
            textAlign: "center",
            marginTop: 5,
            color:
              photos.length === 3
                ? "#12B76A"
                : "#667085",
            fontWeight: "600",
          }}
        >
          {photos.length}/3 photos captured
        </Text>

        {/* REFERENCE CARD */}
        <View
          style={{
            marginTop: 20,
            paddingTop: 18,
            borderTopWidth: 1,
            borderTopColor: "#EAECF0",
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "700",
              color: "#344054",
              marginBottom: 6,
            }}
          >
            Reference Colour Card
          </Text>

          <Text
            style={{
              fontSize: 13,
              color: "#667085",
              marginBottom: 12,
            }}
          >
            Capture the reference colour card separately for colour
            calibration and comparison.
          </Text>

          <TouchableOpacity
            style={styles.captureButton}
            onPress={async () => {
              try {
                if (!permission?.granted) {
                  const response = await requestPermission();

                  if (!response.granted) {
                    alert("Camera permission is required.");
                    return;
                  }
                }

                setShowReferenceCamera(true);
              } catch {
                alert("Unable to access camera.");
              }
            }}
          >
            <Text style={styles.captureButtonText}>
              📷 Upload Reference Card
            </Text>
          </TouchableOpacity>

          {referenceCardPhoto && (
            <View
              style={{
                marginTop: 15,
                borderWidth: 1,
                borderColor: "#D0D5DD",
                borderRadius: 10,
                padding: 10,
              }}
            >
              <Text
                style={{
                  fontWeight: "700",
                  fontSize: 14,
                  color: "#344054",
                  marginBottom: 8,
                }}
              >
                Reference Card Preview
              </Text>

              <Image
                source={{ uri: referenceCardPhoto }}
                style={{
                  width: "100%",
                  height: 220,
                  borderRadius: 8,
                }}
                resizeMode="cover"
              />

              <View style={styles.successBox}>
                <Text style={styles.successText}>
                  ✓ Reference Card Captured Successfully
                </Text>
              </View>

              <TouchableOpacity
                style={styles.retakeButton}
                onPress={() => setShowReferenceCamera(true)}
              >
                <Text style={styles.retakeText}>
                  Retake Reference Card
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {/* OFFICER DETAILS */}
      <View style={styles.officerCard}>
        <Text style={styles.officerTitle}>
          Officer Details
        </Text>

        <Text style={styles.inputLabel}>
          Officer Name
        </Text>

        <View style={styles.readOnlyBox}>
          <Text style={styles.readOnlyText}>
            {officer.name}
          </Text>
        </View>

        <Text style={styles.inputLabel}>
          Officer ID
        </Text>

        <View style={styles.readOnlyBox}>
          <Text style={styles.readOnlyText}>
            {officer.id}
          </Text>
        </View>

        <Text style={styles.inputLabel}>
          Department / Unit
        </Text>

        <View style={styles.readOnlyBox}>
          <Text style={styles.readOnlyText}>
            {officer.department}
          </Text>
        </View>

        <Text style={styles.inputLabel}>
          Contact Number (Optional)
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter contact number"
          value={contactNumber}
          onChangeText={setContactNumber}
          keyboardType="phone-pad"
        />
      </View>

      {/* TEST DETAILS */}
      <View style={styles.officerCard}>
        <Text style={styles.officerTitle}>
          Test Details
        </Text>

        <Text style={styles.detailLabel}>
          Test ID
        </Text>

        <Text style={styles.testIdText}>
          {testId}
        </Text>
      </View>

     {/* AI ANALYSIS */}
<View style={styles.analysisCard}>
  <Text style={styles.analysisTitle}>
    AI Analysis
  </Text>

  <Text style={styles.analysisText}>
    AI analysis compares the captured test images and
    reference colour card to check the consistency of the
    observed colour pattern.
  </Text>

  <TouchableOpacity
    style={[
      styles.analyseButton,
      photos.length < 3 && styles.disabledButton,
    ]}
    disabled={photos.length < 3 || analysing}
    onPress={analyseTest}
  >
    <Text
      style={
        photos.length === 3
          ? styles.analyseText
          : styles.disabledText
      }
    >
      {analysing
        ? "Analysing..."
        : photos.length < 3
          ? "Capture 3 Photos First"
          : "Analyse Test"}
    </Text>
  </TouchableOpacity>

  {/* PROCESSING */}
  {analysing && (
    <View style={styles.processingBox}>
      <Text style={styles.processingText}>
        🔍 Analysing test images...
      </Text>

      <Text style={styles.processingSubtext}>
        Comparing colour patterns and image quality.
      </Text>
    </View>
  )}

  {/* RESULT */}
  {result && (
    <View style={styles.resultBox}>
      <Text style={styles.resultTitle}>
        AI Analysis Result
      </Text>

      {/* ONLY INCONCLUSIVE RESULT */}
      <Text style={styles.resultValue}>
        INCONCLUSIVE
      </Text>

      {/* CONFIDENCE SCORE */}
      <Text style={styles.confidenceText}>
        Confidence Score: {confidence}%
      </Text>

      <View style={styles.progressBackground}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${confidence}%`,
            },
          ]}
        />
      </View>

      <Text
        style={{
          marginTop: 10,
          color: "#667085",
          fontSize: 13,
          lineHeight: 19,
        }}
      >
        The captured colour pattern could not be classified
        with sufficient certainty. Laboratory confirmation
        is required.
      </Text>
    </View>
  )}

  {/* UNIQUE QR */}
  {result && (
    <View style={styles.qrCard}>
      <Text style={styles.qrTitle}>
        Digital Test QR
      </Text>

      <Text style={styles.qrDescription}>
        Scan this QR code to verify this digital test record.
      </Text>

      <View style={styles.qrContainer}>
        <QRCode
          value={JSON.stringify({
            testId: testId,
            result: "INCONCLUSIVE",
            confidence: confidence,
            officer: officerId || "OFF-102",
            date: testDateTime.toISOString(),
            uniqueVerificationId:
              `${testId}-${Date.now()}`,
          })}
          size={220}
        />
      </View>

      <Text style={styles.qrTestId}>
        Test ID: {testId}
      </Text>
    </View>
  )}

  {/* NOTICE */}
  <View style={styles.notice}>
    <Text style={styles.noticeText}>
      ⚠️ This is a presumptive field-test result and does
      not replace laboratory confirmation.
    </Text>
  </View>
</View>
    </ScrollView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>

      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

/* =====================================================
   QR SCANNER
===================================================== */

function ScanTest({
  testHistory,
  onPrevious,
  onReport,
}: {
  testHistory: TestRecord[];
  onPrevious: () => void;
  onReport: (test: TestRecord) => void;
}) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [message, setMessage] = useState("");

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text>Checking camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <ScrollView
        style={styles.dashboard}
        contentContainerStyle={styles.content}
      >
        <TouchableOpacity style={styles.previousButton} onPress={onPrevious}>
          <Text style={styles.previousButtonText}>← Previous</Text>
        </TouchableOpacity>
        <Text style={styles.historyHeading}>Scan Test</Text>
        <Text style={styles.historyDescription}>
          Camera permission is required to scan the DrugSure QR code.
        </Text>
        <TouchableOpacity
          style={styles.loginButton}
          onPress={requestPermission}
        >
          <Text style={styles.loginText}>Allow Camera</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);

    try {
      const qrData = JSON.parse(data) as Partial<TestRecord> & {
        testId?: string;
      };
      const id = qrData.testId || qrData.id;

      if (
        !id ||
        !qrData.result ||
        qrData.confidence === undefined ||
        !qrData.date
      ) {
        throw new Error("Invalid QR data");
      }

      const foundTest = testHistory.find((test) => test.id === id);
      if (foundTest) {
        onReport(foundTest);
        return;
      }

      onReport({
        id,
        result: String(qrData.result),
        confidence: Number(qrData.confidence),
        date: String(qrData.date),
        officer: String(qrData.officer || "OFF-102"),
      });
    } catch {
      setMessage("Invalid DrugSure QR code.");
      setScanned(false);
    }
  };

  return (
    <ScrollView style={styles.dashboard} contentContainerStyle={styles.content}>
      <TouchableOpacity style={styles.previousButton} onPress={onPrevious}>
        <Text style={styles.previousButtonText}>← Previous</Text>
      </TouchableOpacity>
      <Text style={styles.historyHeading}>Scan Test</Text>
      <Text style={styles.historyDescription}>
        Scan the DrugSure QR code to retrieve the test report.
      </Text>

      <View style={styles.scannerCard}>
        <CameraView
          style={styles.scannerCamera}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        />
        <View style={styles.scanOverlay} pointerEvents="none">
          <View style={styles.scanBox} />
        </View>
      </View>

      {message !== "" && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{message}</Text>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => {
              setMessage("");
              setScanned(false);
            }}
          >
            <Text style={styles.loginText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      )}

      {scanned && message === "" && (
        <Text style={styles.processingText}>
          QR code detected. Loading report...
        </Text>
      )}
    </ScrollView>
  );
}

function exportReportAsPDF(test: TestRecord) {
  if (typeof window === "undefined") {
    alert("PDF export is currently available in the web version.");
    return;
  }

  const resultClass =
    test.result === "POSITIVE"
      ? "positive"
      : test.result === "NEGATIVE"
        ? "negative"
        : "inconclusive";

  const printWindow = window.open("", "_blank", "width=900,height=1000");

  if (!printWindow) {
    alert("Please allow pop-ups in your browser to export the PDF.");
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>DrugSure Report - ${test.id}</title>
        <meta charset="UTF-8" />
        <style>
          * { box-sizing: border-box; }
          body {
            margin: 0;
            padding: 40px;
            font-family: Arial, Helvetica, sans-serif;
            background: #f5f7fa;
            color: #101828;
          }
          .page {
            max-width: 760px;
            margin: 0 auto;
            background: white;
            border: 1px solid #d0d5dd;
            border-radius: 16px;
            padding: 40px;
          }
          .logo {
            text-align: center;
            color: #163a5f;
            font-size: 32px;
            font-weight: 800;
            margin-bottom: 6px;
          }
          .title {
            text-align: center;
            color: #667085;
            font-size: 16px;
            font-weight: 700;
            letter-spacing: 0.5px;
          }
          .divider {
            height: 1px;
            background: #e4e7ec;
            margin: 24px 0;
          }
          .row {
            display: flex;
            justify-content: space-between;
            gap: 30px;
            padding: 14px 0;
            border-bottom: 1px solid #f2f4f7;
            font-size: 15px;
          }
          .label { color: #667085; }
          .value {
            color: #101828;
            font-weight: 700;
            text-align: right;
          }
          .positive { color: #b42318; font-weight: 800; }
          .negative { color: #027a48; font-weight: 800; }
          .inconclusive { color: #b54708; font-weight: 800; }
          .verified {
            margin-top: 24px;
            padding: 15px;
            border-radius: 10px;
            background: #ecfdf3;
            color: #027a48;
            text-align: center;
            font-weight: 800;
          }
          .warning {
            margin-top: 20px;
            padding: 14px;
            border: 1px solid #fca5a5;
            border-radius: 10px;
            background: #fef2f2;
            color: #991b1b;
            text-align: center;
            font-size: 13px;
            line-height: 1.5;
          }
          .footer {
            margin-top: 28px;
            text-align: center;
            color: #98a2b3;
            font-size: 11px;
          }
          @media print {
            body { background: white; padding: 0; }
            .page {
              max-width: none;
              border: none;
              border-radius: 0;
              padding: 20px;
            }
          }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="logo">DrugSure</div>
          <div class="title">FIELD DRUG TEST REPORT</div>
          <div class="divider"></div>

          <div class="row">
            <span class="label">Test ID</span>
            <span class="value">${test.id}</span>
          </div>
          <div class="row">
            <span class="label">Result</span>
            <span class="value ${resultClass}">${test.result}</span>
          </div>
          <div class="row">
            <span class="label">Confidence</span>
            <span class="value">${test.confidence}%</span>
          </div>
          <div class="row">
            <span class="label">Date &amp; Time</span>
            <span class="value">${test.date}</span>
          </div>
          <div class="row">
            <span class="label">Officer ID</span>
            <span class="value">${test.officer}</span>
          </div>

          <div class="verified">✓ QR VERIFIED TEST RECORD</div>

          <div class="warning">
            ⚠️ This is a presumptive field-test result and does not replace
            laboratory confirmation.
          </div>

          <div class="footer">
            Generated by DrugSure Digital Field Testing Platform
          </div>
        </div>

        <script>
          window.onload = function () {
            setTimeout(function () {
              window.print();
            }, 300);
          };
        </script>
      </body>
    </html>
  `);

  printWindow.document.close();
}

/* =====================================================
   TEST REPORT
===================================================== */

function TestReport({
  test,
  onPrevious,
}: {
  test: TestRecord;
  onPrevious: () => void;
}) {
  const isPositive = test.result === "POSITIVE";
  const isNegative = test.result === "NEGATIVE";

  return (
    <ScrollView style={styles.dashboard} contentContainerStyle={styles.content}>
      <TouchableOpacity style={styles.previousButton} onPress={onPrevious}>
        <Text style={styles.previousButtonText}>← Previous</Text>
      </TouchableOpacity>
      <Text style={styles.historyHeading}>Test Report</Text>
      <Text style={styles.historyDescription}>
        Digital DrugSure field-test report.
      </Text>

      <View style={styles.reportCard}>
        <Text style={styles.reportLogo}>DrugSure</Text>
        <Text style={styles.reportTitle}>FIELD DRUG TEST REPORT</Text>
        <View style={styles.reportDivider} />

        <View style={styles.reportRow}>
          <Text style={styles.reportLabel}>Test ID</Text>
          <Text style={styles.reportValue}>{test.id}</Text>
        </View>
        <View style={styles.reportRow}>
          <Text style={styles.reportLabel}>Result</Text>
          <Text
            style={
              isPositive
                ? styles.positive
                : isNegative
                  ? styles.negative
                  : styles.inconclusive
            }
          >
            {test.result}
          </Text>
        </View>
        <View style={styles.reportRow}>
          <Text style={styles.reportLabel}>Confidence</Text>
          <Text style={styles.reportValue}>{test.confidence}%</Text>
        </View>
        <View style={styles.reportRow}>
          <Text style={styles.reportLabel}>Date & Time</Text>
          <Text style={styles.reportValue}>{test.date}</Text>
        </View>
        <View style={styles.reportRow}>
          <Text style={styles.reportLabel}>Officer ID</Text>
          <Text style={styles.reportValue}>{test.officer}</Text>
        </View>

        <View style={styles.verifiedBox}>
          <Text style={styles.verifiedText}>✓ QR VERIFIED TEST RECORD</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.pdfButton}
        onPress={() => exportReportAsPDF(test)}
      >
        <Text style={styles.pdfButtonText}>📄 Export Result as PDF</Text>
      </TouchableOpacity>

      <View style={styles.notice}>
        <Text style={styles.noticeText}>
          ⚠️ This is a presumptive field-test result and does not replace
          laboratory confirmation.
        </Text>
      </View>
    </ScrollView>
  );
}

/* =====================================================
   STYLES
===================================================== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    justifyContent: "center",
    padding: 24,
  },

  logo: {
    fontSize: 38,
    fontWeight: "800",
    color: "#163A5F",
    textAlign: "center",
  },

  tagline: {
    fontSize: 14,
    color: "#667085",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 28,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    maxWidth: 450,
    width: "100%",
    alignSelf: "center",
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#101828",
  },

  subtitle: {
    fontSize: 14,
    color: "#667085",
    marginTop: 6,
    marginBottom: 24,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#344054",
    marginBottom: 8,
    marginTop: 12,
  },

  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#D0D5DD",
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
    marginBottom: 12,
  },

  forgot: {
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "right",
    marginTop: 4,
  },

  loginButton: {
    height: 52,
    backgroundColor: "#163A5F",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
  },

  adminLoginButton: {
    height: 52,
    backgroundColor: "#475569",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
  },

  loginText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  adminLoginText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  security: {
    textAlign: "center",
    color: "#98A2B3",
    fontSize: 12,
    marginTop: 18,
  },

  dashboard: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    paddingHorizontal: 24,
  },

  content: {
    paddingTop: 30,
    paddingBottom: 50,
  },

  /* ==========================================
     PREVIOUS BUTTON
  ========================================== */

  previousButton: {
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D0D5DD",
    borderRadius: 9,
    paddingHorizontal: 15,
    paddingVertical: 9,
    marginBottom: 18,
  },

  previousButtonText: {
    color: "#163A5F",
    fontSize: 14,
    fontWeight: "700",
  },

dashboardHeader: {
  width: "100%",
  alignItems: "flex-start",
  justifyContent: "flex-start",
  paddingHorizontal: 20,
  paddingTop: 10,
  paddingBottom: 15,
},

  smallText: {
    color: "#667085",
    fontSize: 14,
  },

  dashboardTitle: {
    color: "#101828",
    fontSize: 26,
    fontWeight: "800",
    marginTop: 4,
  },

  logout: {
    color: "#D92D20",
    fontWeight: "600",
  },

  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginTop: 22,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  profileName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#101828",
  },

  profileId: {
    color: "#667085",
    marginTop: 4,
  },

  status: {
    color: "#12B76A",
    fontWeight: "600",
  },

  newTestButton: {
    backgroundColor: "#163A5F",
    borderRadius: 16,
    padding: 20,
    marginTop: 18,
    flexDirection: "row",
    alignItems: "center",
  },

  plus: {
    color: "#FFFFFF",
    fontSize: 32,
    marginRight: 14,
  },

  newTestTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },

  newTestSubtitle: {
    color: "#D9E5F2",
    marginTop: 4,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#101828",
    marginTop: 28,
    marginBottom: 12,
  },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  statCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    flex: 1,
    marginHorizontal: 4,
    alignItems: "center",
  },

  statNumber: {
    fontSize: 22,
    fontWeight: "800",
    color: "#101828",
  },

  statLabel: {
    fontSize: 12,
    color: "#667085",
    marginTop: 4,
  },

  statCardFull: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    alignItems: "center",
  },

  inconclusiveNumber: {
    fontSize: 22,
    fontWeight: "800",
    color: "#F59E0B",
  },

  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  actionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    flex: 1,
    marginHorizontal: 4,
  },

  actionIcon: {
    fontSize: 24,
  },

  actionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#101828",
    marginTop: 8,
  },

  actionText: {
    fontSize: 12,
    color: "#667085",
    marginTop: 2,
  },

  testCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  testInfo: {
    gap: 2,
  },

  testId: {
    fontWeight: "700",
    color: "#101828",
  },

  testTime: {
    fontSize: 12,
    color: "#667085",
  },

  negative: {
    color: "#16A34A",
    fontWeight: "700",
  },

  positive: {
    color: "#DC2626",
    fontWeight: "700",
  },

  inconclusive: {
    color: "#D97706",
    fontWeight: "700",
  },

  /* ==========================================
     ADMIN
  ========================================== */

  adminScanButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginTop: 20,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D0D5DD",
  },
  adminScanIconBox: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: "#EEF4FA",
    alignItems: "center",
    justifyContent: "center",
  },
  adminScanIcon: { fontSize: 26 },
  adminScanTextBox: { flex: 1, marginLeft: 14 },
  adminScanTitle: { fontSize: 16, fontWeight: "800", color: "#163A5F" },
  adminScanSubtitle: {
    fontSize: 12,
    color: "#667085",
    marginTop: 4,
    lineHeight: 17,
  },
  adminScanArrow: { fontSize: 30, color: "#163A5F", marginLeft: 8 },

  adminHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  adminSmallText: {
    color: "#667085",
    fontSize: 13,
  },

  adminTitle: {
    color: "#101828",
    fontSize: 24,
    fontWeight: "800",
  },

  adminWelcomeCard: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 18,
    marginTop: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  adminWelcomeTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  adminWelcomeText: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 4,
  },

  adminBadge: {
    backgroundColor: "#334155",
    color: "#38BDF8",
    fontWeight: "700",
    fontSize: 11,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },

  adminStatsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },

  adminStatCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    flex: 1,
    marginHorizontal: 3,
    alignItems: "center",
  },

  adminStatIcon: {
    fontSize: 20,
  },

  adminStatNumber: {
    fontSize: 20,
    fontWeight: "800",
    color: "#101828",
    marginTop: 2,
  },

  adminStatLabel: {
    fontSize: 11,
    color: "#667085",
    marginTop: 2,
  },

  adminPositiveNumber: {
    fontSize: 20,
    fontWeight: "800",
    color: "#DC2626",
  },

  adminNegativeNumber: {
    fontSize: 20,
    fontWeight: "800",
    color: "#16A34A",
  },

  adminInconclusiveNumber: {
    fontSize: 20,
    fontWeight: "800",
    color: "#D97706",
  },

  adminCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
  },

  adminResultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },

  adminResultLabel: {
    fontSize: 13,
    fontWeight: "600",
  },

  adminResultNumber: {
    fontSize: 13,
    color: "#667085",
  },

  adminProgressBackground: {
    height: 8,
    backgroundColor: "#F1F5F9",
    borderRadius: 4,
    marginTop: 6,
    marginBottom: 8,
    overflow: "hidden",
  },

  adminNegativeBar: {
    height: "100%",
    backgroundColor: "#16A34A",
  },

  adminPositiveBar: {
    height: "100%",
    backgroundColor: "#DC2626",
  },

  adminInconclusiveBar: {
    height: "100%",
    backgroundColor: "#D97706",
  },

  adminOfficerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },

  adminOfficerIcon: {
    marginRight: 12,
  },

  adminOfficerEmoji: {
    fontSize: 20,
  },

  adminOfficerInfo: {
    flex: 1,
  },

  adminOfficerName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#101828",
  },

  adminOfficerId: {
    fontSize: 12,
    color: "#667085",
  },

  officerActive: {
    color: "#16A34A",
    fontSize: 12,
    fontWeight: "600",
  },

  officerOffline: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "600",
  },

  adminTestCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  adminTestLeft: {
    gap: 2,
  },

  adminTestId: {
    fontWeight: "700",
    color: "#101828",
  },

  adminTestDetails: {
    fontSize: 12,
    color: "#667085",
  },

  systemStatusCard: {
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    borderRadius: 12,
    padding: 14,
  },

  systemStatusTitle: {
    color: "#166534",
    fontWeight: "700",
    fontSize: 14,
  },

  systemStatusText: {
    color: "#15803D",
    fontSize: 12,
    marginTop: 4,
  },

  /* ==========================================
     ANALYTICS
  ========================================== */

  historyHeading: {
    fontSize: 24,
    fontWeight: "800",
    color: "#101828",
  },

  historyDescription: {
    fontSize: 13,
    color: "#667085",
    marginTop: 4,
    marginBottom: 16,
  },

  analyticsTotalCard: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
  },

  analyticsPageTitle: {
    color: "#38BDF8",
    fontWeight: "700",
    fontSize: 14,
  },

  analyticsTotalLabel: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 8,
  },

  analyticsTotalNumber: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "800",
  },

  analyticsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },

  analyticsCardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#101828",
    marginBottom: 12,
  },

  resultAnalyticsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },

  resultEmoji: {
    marginRight: 8,
  },

  resultAnalyticsLabel: {
    flex: 1,
    fontWeight: "600",
  },

  resultAnalyticsNumber: {
    fontWeight: "700",
  },

  distributionRow: {
    marginBottom: 12,
  },

  distributionLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  analyticsLabel: {
    fontSize: 13,
    fontWeight: "600",
  },

  analyticsPercent: {
    fontSize: 13,
    color: "#667085",
  },

  distributionBarBackground: {
    height: 8,
    backgroundColor: "#F1F5F9",
    borderRadius: 4,
    marginTop: 4,
    overflow: "hidden",
  },

  negativeBar: {
    height: "100%",
    backgroundColor: "#16A34A",
  },

  positiveBar: {
    height: "100%",
    backgroundColor: "#DC2626",
  },

  inconclusiveBar: {
    height: "100%",
    backgroundColor: "#D97706",
  },

  activityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },

  activityLabel: {
    color: "#667085",
  },

  activityNumber: {
    fontWeight: "700",
  },

  /* ==========================================
     HISTORY
  ========================================== */

  historyCountCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    alignItems: "center",
  },

  historyCountNumber: {
    fontSize: 28,
    fontWeight: "800",
    color: "#163A5F",
  },

  historyCountText: {
    color: "#667085",
    fontSize: 12,
  },

  historyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },

  historyTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    paddingBottom: 12,
  },

  historyTestId: {
    fontWeight: "800",
    fontSize: 16,
    color: "#101828",
  },

  historyDate: {
    fontSize: 12,
    color: "#667085",
    marginTop: 2,
  },

  historySectionTitle: {
    fontWeight: "700",
    fontSize: 13,
    color: "#101828",
    marginTop: 12,
    marginBottom: 8,
  },

  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },

  historyLabel: {
    fontSize: 12,
    color: "#667085",
  },

  historyValue: {
    fontSize: 12,
    fontWeight: "600",
    color: "#101828",
  },

  /* ==========================================
     NEW TEST
  ========================================== */

  testDescription: {
    fontSize: 13,
    color: "#667085",
    marginTop: 4,
    marginBottom: 16,
  },

  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },

  infoHeading: {
    fontWeight: "700",
    fontSize: 15,
    marginBottom: 12,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },

  infoLabel: {
    color: "#667085",
    fontSize: 13,
  },

  infoValue: {
    fontWeight: "600",
    fontSize: 13,
  },

  captureCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    alignItems: "center",
  },

  cameraIcon: {
    fontSize: 32,
  },

  captureTitle: {
    fontWeight: "700",
    fontSize: 16,
    marginTop: 8,
  },

  captureText: {
    fontSize: 12,
    color: "#667085",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 14,
  },

  captureButton: {
    backgroundColor: "#163A5F",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },

  captureButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  previewContainer: {
    width: "100%",
    alignItems: "center",
  },

  previewLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#667085",
    marginBottom: 8,
  },

  previewImage: {
    width: "100%",
    height: 200,
    borderRadius: 8,
  },

  successBox: {
    backgroundColor: "#DCFCE7",
    padding: 8,
    borderRadius: 6,
    marginTop: 8,
    width: "100%",
  },

  successText: {
    color: "#15803D",
    fontSize: 12,
    textAlign: "center",
    fontWeight: "600",
  },

  retakeButton: {
    marginTop: 8,
  },

  retakeText: {
    color: "#2563EB",
    fontWeight: "600",
  },

  officerCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },

  officerTitle: {
    fontWeight: "700",
    fontSize: 15,
    marginBottom: 12,
  },

  detailLabel: {
    fontSize: 12,
    color: "#667085",
  },

  testIdText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#163A5F",
    marginTop: 4,
  },

  analysisCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },

  analysisTitle: {
    fontWeight: "700",
    fontSize: 15,
  },

  analysisText: {
    fontSize: 12,
    color: "#667085",
    marginTop: 4,
    marginBottom: 12,
  },

  analyseButton: {
    backgroundColor: "#163A5F",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },

  disabledButton: {
    backgroundColor: "#E2E8F0",
  },

  analyseText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  disabledText: {
    color: "#94A3B8",
    fontWeight: "700",
  },

  processingBox: {
    marginTop: 12,
    padding: 12,
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
  },

  processingText: {
    fontWeight: "600",
    fontSize: 13,
  },

  processingSubtext: {
    fontSize: 11,
    color: "#667085",
    marginTop: 2,
  },

  resultBox: {
    marginTop: 12,
    padding: 12,
    backgroundColor: "#FEF3C7",
    borderRadius: 8,
  },

  resultTitle: {
    fontSize: 12,
    color: "#92400E",
    fontWeight: "600",
  },

  resultValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#B45309",
    marginTop: 2,
  },
  quickAction: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E4E7EC",
  },

  quickActionIcon: {
    fontSize: 28,
    marginRight: 14,
  },

  quickActionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#101828",
  },

  quickActionSubtitle: {
    fontSize: 12,
    color: "#667085",
    marginTop: 3,
  },

  qrCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 20,
    marginTop: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E4E7EC",
  },

  qrTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#163A5F",
    marginBottom: 8,
  },

  qrDescription: {
    fontSize: 13,
    color: "#667085",
    textAlign: "center",
    marginBottom: 18,
  },

  qrContainer: {
    backgroundColor: "#FFFFFF",
    padding: 12,
  },

  qrTestId: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: "700",
    color: "#163A5F",
  },

  confidenceText: {
    fontSize: 12,
    color: "#B45309",
    marginTop: 4,
  },

  progressBackground: {
    height: 6,
    backgroundColor: "#FDE68A",
    borderRadius: 3,
    marginTop: 6,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#D97706",
  },

  pdfButton: {
    width: "100%",
    maxWidth: 650,
    alignSelf: "center",
    backgroundColor: "#163A5F",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginTop: 16,
    alignItems: "center",
  },
  pdfButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  notice: {
    padding: 12,
    backgroundColor: "#FEF2F2",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },

  noticeText: {
    fontSize: 11,
    color: "#991B1B",
    textAlign: "center",
  },

  scannerCard: {
    width: "100%",
    maxWidth: 500,
    height: 420,
    alignSelf: "center",
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#000000",
    marginTop: 20,
  },

  scannerCamera: {
    flex: 1,
  },

  scanOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },

  scanBox: {
    width: 240,
    height: 240,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    borderRadius: 18,
  },

  errorBox: {
    backgroundColor: "#FEF3F2",
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    width: "100%",
  },

  errorText: {
    color: "#B42318",
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 12,
  },

  reportCard: {
    width: "100%",
    maxWidth: 650,
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#E4E7EC",
  },

  reportLogo: {
    fontSize: 26,
    fontWeight: "900",
    color: "#163A5F",
    textAlign: "center",
  },

  reportTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#667085",
    textAlign: "center",
    marginTop: 5,
  },

  reportDivider: {
    height: 1,
    backgroundColor: "#E4E7EC",
    marginVertical: 20,
  },

  reportRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F2F4F7",
  },

  reportLabel: {
    color: "#667085",
    fontSize: 14,
  },

  reportValue: {
    color: "#101828",
    fontSize: 14,
    fontWeight: "700",
    maxWidth: "60%",
    textAlign: "right",
  },

  verifiedBox: {
    backgroundColor: "#ECFDF3",
    padding: 14,
    borderRadius: 10,
    marginTop: 20,
  },

  verifiedText: {
    color: "#027A48",
    textAlign: "center",
    fontWeight: "800",
  },

  /* ==========================================
     CAMERA
  ========================================== */

  cameraScreen: {
    flex: 1,
    backgroundColor: "#000000",
    paddingTop: 40,
    paddingHorizontal: 16,
  },

  camera: {
    flex: 1,
    marginTop: 10,
    borderRadius: 12,
    overflow: "hidden",
  },

  cameraControls: {
    position: "absolute",
    bottom: 40,
    left: 20,
    right: 20,
    gap: 12,
  },

  capturePhotoButton: {
    backgroundColor: "#163A5F",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },

  capturePhotoText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
  },

  closeCameraButton: {
    backgroundColor: "#334155",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  closeCameraText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  createCaseButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    marginTop: 18,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D0D5DD",
  },

  createCaseIcon: {
    fontSize: 30,
    marginRight: 14,
  },

  createCaseTitle: {
    color: "#163A5F",
    fontSize: 17,
    fontWeight: "700",
  },

  createCaseSubtitle: {
    color: "#667085",
    marginTop: 4,
    fontSize: 13,
  },

  caseIdText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#163A5F",
    marginTop: 4,
    marginBottom: 14,
  },

  saveCaseButton: {
    backgroundColor: "#163A5F",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 4,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#163A5F",
    marginBottom: 8,
  },

  gpsBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F7FA",
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 10,
    padding: 12,
  },

  gpsIcon: {
    fontSize: 22,
    marginRight: 10,
  },

  gpsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#163A5F",
  },

  gpsCoordinates: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },

  gpsStatus: {
    fontSize: 11,
    fontWeight: "700",
    color: "#16803C",
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  saveCaseText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  readOnlyBox: {
    backgroundColor: "#F5F7FA",
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 10,
    padding: 14,
  },

  readOnlyText: {
    fontSize: 15,
    color: "#333",
    fontWeight: "500",
  },
  evidenceButton: {
    backgroundColor: "#163A5F",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 12,
  },

  evidenceButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  evidencePreview: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    marginBottom: 16,
    resizeMode: "cover",
  },
  addWitnessButton: {
    backgroundColor: "#163A5F",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 12,
  },

  addWitnessButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  witnessCard: {
    backgroundColor: "#F5F7FA",
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
  },

  witnessNumber: {
    fontSize: 15,
    fontWeight: "700",
    color: "#163A5F",
    marginBottom: 6,
  },

  witnessDetail: {
    fontSize: 13,
    color: "#444",
    marginBottom: 4,
  },
  dropdownButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
  },

  dropdownList: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 10,
    marginBottom: 12,
    overflow: "hidden",
  },

  dropdownOption: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E9EE",
  },

  dropdownOptionText: {
    fontSize: 14,
    color: "#333",
  },

  dropdownArrow: {
    fontSize: 12,
    color: "#163A5F",
  },

  selectedCaseCard: {
    backgroundColor: "#F5F7FA",
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 10,
    padding: 14,
    marginTop: 10,
  },

  selectedCaseTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#163A5F",
    marginBottom: 10,
  },

  caseDetailText: {
    fontSize: 13,
    color: "#444",
    marginBottom: 6,
  },
  /* =====================================================
     ADMIN CASES
  ===================================================== */

  adminStatTapText: {
    fontSize: 11,
    color: "#163A5F",
    fontWeight: "600",
    marginTop: 5,
  },

  adminCaseCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },

  adminCaseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },

  adminCaseId: {
    fontSize: 16,
    fontWeight: "700",
    color: "#163A5F",
  },

  adminCaseNumber: {
    fontSize: 13,
    color: "#555",
    marginBottom: 8,
  },

  adminCaseDetails: {
    fontSize: 13,
    color: "#555",
    marginBottom: 5,
  },

  viewCaseText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#163A5F",
    marginTop: 10,
  },

  caseActiveStatus: {
    fontSize: 12,
    fontWeight: "700",
    color: "#18864B",
  },

  caseClosedStatus: {
    fontSize: 12,
    fontWeight: "700",
    color: "#777777",
  },

  adminCaseDetailHeader: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  adminCaseDetailId: {
    fontSize: 19,
    fontWeight: "700",
    color: "#163A5F",
  },

  adminCaseSubCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
  },

  adminCaseSubTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#163A5F",
    marginBottom: 10,
  },

  adminDetailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 1,
    borderBottomColor: "#EEF1F4",
    paddingVertical: 9,
  },

  adminDetailLabel: {
    fontSize: 13,
    color: "#666",
    flex: 1,
    marginRight: 10,
  },

  adminDetailValue: {
    fontSize: 13,
    color: "#222",
    fontWeight: "600",
    flex: 1.4,
    textAlign: "right",
  },

  emptyCaseText: {
    fontSize: 14,
    color: "#777",
    textAlign: "center",
    paddingVertical: 10,
  },

  custodyRow: {
    flexDirection: "row",
    marginBottom: 18,
  },

  custodyDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#E8F5EE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  custodyDotText: {
    fontSize: 14,
    color: "#18864B",
    fontWeight: "700",
  },

  custodyInfo: {
    flex: 1,
  },

  custodyAction: {
    fontSize: 14,
    fontWeight: "700",
    color: "#163A5F",
    marginBottom: 3,
  },

  custodyDetails: {
    fontSize: 12,
    color: "#666",
    marginBottom: 2,
  },
  /* =====================================================
     KIT EXPIRY / VALIDATION ALERTS
  ===================================================== */

  kitAlertRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF1F4",
  },

  kitAlertIcon: {
    width: 35,
    alignItems: "center",
    paddingTop: 2,
  },

  kitAlertInfo: {
    flex: 1,
    marginLeft: 6,
  },

  kitAlertTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#163A5F",
    marginBottom: 4,
  },

  kitAlertDetails: {
    fontSize: 12,
    color: "#666",
    marginBottom: 3,
  },

  kitAlertExpiry: {
    fontSize: 12,
    fontWeight: "600",
    color: "#444",
    marginTop: 2,
  },

  kitExpiredText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#C62828",
    marginLeft: 8,
  },

  kitExpiringText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#D97706",
    marginLeft: 8,
  },

  kitValidText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#18864B",
    marginLeft: 8,
  },
  /* =====================================================
     ADMIN ANALYTICS
  ===================================================== */

  analyticsFilterCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
  },

  analyticsFilterLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#163A5F",
    marginBottom: 10,
  },

  analyticsFilterButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  analyticsFilterButton: {
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#FFFFFF",
  },

  analyticsFilterButtonActive: {
    backgroundColor: "#163A5F",
    borderColor: "#163A5F",
  },

  analyticsFilterButtonText: {
    fontSize: 12,
    color: "#555",
    fontWeight: "600",
  },

  analyticsFilterButtonTextActive: {
    color: "#FFFFFF",
  },

  analyticsInputBox: {
    marginTop: 14,
  },

  analyticsInputLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#555",
    marginBottom: 6,
  },

  analyticsInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 9,
    padding: 12,
    fontSize: 14,
    marginBottom: 12,
  },

  analyticsDropdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 9,
    padding: 13,
    marginTop: 10,
  },

  analyticsDropdownText: {
    fontSize: 14,
    color: "#333",
  },

  analyticsDropdownList: {
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 9,
    marginTop: 5,
    overflow: "hidden",
  },

  analyticsDropdownOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF1F4",
  },

  analyticsDropdownOptionText: {
    fontSize: 13,
    color: "#333",
  },

  analyticsStatCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D9E0E7",
    borderRadius: 12,
    padding: 15,
    marginHorizontal: 4,
    alignItems: "center",
    minHeight: 125,
    justifyContent: "center",
  },

  analyticsStatIcon: {
    fontSize: 24,
    marginBottom: 6,
  },

  analyticsStatNumber: {
    fontSize: 24,
    fontWeight: "800",
    color: "#163A5F",
  },

  analyticsStatLabel: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    marginTop: 5,
  },
  analyticsStatTapText: {
  fontSize: 11,
  color: "#2563eb",
  marginTop: 6,
  fontWeight: "600",
},

  trendRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },

  trendLabel: {
    width: 55,
    fontSize: 11,
    color: "#666",
  },

  trendBarBackground: {
    flex: 1,
    height: 10,
    backgroundColor: "#EEF1F4",
    borderRadius: 5,
    overflow: "hidden",
  },

  trendBar: {
    height: "100%",
    backgroundColor: "#163A5F",
    borderRadius: 5,
  },

  trendNumber: {
    width: 35,
    textAlign: "right",
    fontSize: 12,
    fontWeight: "700",
    color: "#333",
  },
  labStatusCard: {
  backgroundColor: "#FFFFFF",
  borderRadius: 16,
  padding: 18,
  marginBottom: 16,
  borderWidth: 1,
  borderColor: "#E4E7EC",
},

labStatusTitle: {
  fontSize: 18,
  fontWeight: "700",
  color: "#101828",
},

labStatusDivider: {
  height: 1,
  backgroundColor: "#E4E7EC",
  marginVertical: 12,
},

labDetailRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "flex-start",
  paddingVertical: 8,
  gap: 12,
},

labDetailLabel: {
  flex: 1,
  fontSize: 13,
  color: "#667085",
},

labDetailValue: {
  flex: 1,
  fontSize: 13,
  fontWeight: "600",
  color: "#101828",
  textAlign: "right",
},

labStatusRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  paddingVertical: 10,
},

labStatusValue: {
  fontSize: 13,
  fontWeight: "700",
},

labPending: {
  color: "#B54708",
},

labCompleted: {
  color: "#027A48",
},

labRejected: {
  color: "#B42318",
},

labChecklist: {
  marginTop: 12,
  padding: 14,
  backgroundColor: "#F9FAFB",
  borderRadius: 12,
},

labChecklistTitle: {
  fontSize: 14,
  fontWeight: "700",
  color: "#101828",
  marginBottom: 8,
},

labCheckRow: {
  flexDirection: "row",
  alignItems: "center",
  paddingVertical: 6,
},

labCheckIcon: {
  width: 25,
  fontSize: 16,
  fontWeight: "700",
},

labCheckText: {
  fontSize: 13,
  color: "#344054",
},

labSectionHeading: {
  fontSize: 15,
  fontWeight: "700",
  color: "#101828",
  marginTop: 18,
  marginBottom: 6,
},

labReportButton: {
  marginTop: 14,
  backgroundColor: "#101828",
  paddingVertical: 12,
  borderRadius: 10,
  alignItems: "center",
},

labReportButtonText: {
  color: "#FFFFFF",
  fontSize: 14,
  fontWeight: "700",
},
adminEvidenceCard: {
  backgroundColor: "#FFFFFF",
  borderRadius: 16,
  padding: 18,
  marginTop: 16,
  marginBottom: 16,
  borderWidth: 1,
  borderColor: "#E4E7EC",
},

adminEvidenceTitle: {
  fontSize: 18,
  fontWeight: "700",
  color: "#101828",
},

adminEvidenceDivider: {
  height: 1,
  backgroundColor: "#E4E7EC",
  marginVertical: 12,
},

adminEvidenceRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "flex-start",
  paddingVertical: 8,
},

adminEvidenceLabel: {
  flex: 1,
  fontSize: 13,
  color: "#667085",
},

adminEvidenceValue: {
  flex: 1,
  fontSize: 13,
  fontWeight: "600",
  color: "#101828",
  textAlign: "right",
},

adminEvidencePhotoTitle: {
  fontSize: 15,
  fontWeight: "700",
  color: "#101828",
  marginTop: 18,
  marginBottom: 8,
},

adminEvidenceImage: {
  width: "100%",
  height: 220,
  borderRadius: 12,
  backgroundColor: "#F2F4F7",
},

adminNoEvidencePhoto: {
  width: "100%",
  height: 150,
  borderRadius: 12,
  backgroundColor: "#F2F4F7",
  justifyContent: "center",
  alignItems: "center",
},

adminNoEvidenceText: {
  color: "#667085",
  fontSize: 13,
},
finalReportButton: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#101828",
  borderRadius: 14,
  padding: 16,
  marginTop: 18,
  marginBottom: 18,
},

finalReportButtonIcon: {
  fontSize: 28,
  marginRight: 12,
},

finalReportButtonTitle: {
  color: "#FFFFFF",
  fontSize: 16,
  fontWeight: "700",
},

finalReportButtonSubtitle: {
  color: "#D0D5DD",
  fontSize: 12,
  marginTop: 3,
},

finalReportHeaderCard: {
  backgroundColor: "#FFFFFF",
  borderRadius: 16,
  padding: 20,
  marginBottom: 16,
  borderWidth: 1,
  borderColor: "#E4E7EC",
  alignItems: "center",
},

finalReportHeading: {
  fontSize: 24,
  fontWeight: "800",
  color: "#101828",
},

finalReportSubheading: {
  fontSize: 13,
  color: "#667085",
  marginTop: 5,
},

finalReportIdBox: {
  width: "100%",
  backgroundColor: "#F9FAFB",
  borderRadius: 10,
  padding: 12,
  marginTop: 16,
  alignItems: "center",
},

finalReportIdLabel: {
  fontSize: 11,
  color: "#667085",
},

finalReportIdValue: {
  fontSize: 15,
  fontWeight: "700",
  color: "#101828",
  marginTop: 4,
},

finalReportSection: {
  backgroundColor: "#FFFFFF",
  borderRadius: 16,
  padding: 18,
  marginBottom: 14,
  borderWidth: 1,
  borderColor: "#E4E7EC",
},

finalReportSectionTitle: {
  fontSize: 17,
  fontWeight: "700",
  color: "#101828",
},

finalReportDivider: {
  height: 1,
  backgroundColor: "#E4E7EC",
  marginVertical: 12,
},

finalReportRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  paddingVertical: 7,
  gap: 12,
},

finalReportLabel: {
  flex: 1,
  fontSize: 13,
  color: "#667085",
},

finalReportValue: {
  flex: 1,
  fontSize: 13,
  fontWeight: "600",
  color: "#101828",
  textAlign: "right",
},

finalReportSubCard: {
  backgroundColor: "#F9FAFB",
  borderRadius: 12,
  padding: 12,
  marginBottom: 10,
},

finalReportSubTitle: {
  fontSize: 14,
  fontWeight: "700",
  color: "#344054",
  marginBottom: 6,
},

reportActionsCard: {
  backgroundColor: "#FFFFFF",
  borderRadius: 16,
  padding: 18,
  marginTop: 4,
  marginBottom: 30,
  borderWidth: 1,
  borderColor: "#E4E7EC",
},

reportActionsTitle: {
  fontSize: 18,
  fontWeight: "700",
  color: "#101828",
  marginBottom: 12,
},

reportActionButton: {
  backgroundColor: "#F2F4F7",
  borderRadius: 10,
  paddingVertical: 13,
  paddingHorizontal: 14,
  marginTop: 9,
},

reportActionText: {
  color: "#101828",
  fontSize: 14,
  fontWeight: "600",
  textAlign: "center",
},
dropdown: {
  backgroundColor: "#ffffff",
  borderWidth: 1,
  borderColor: "#d0d5dd",
  borderRadius: 10,
  marginTop: 6,
  marginBottom: 12,
  overflow: "hidden",
},

dropdownItemContainer: {
  padding: 12,
  borderBottomWidth: 1,
  borderBottomColor: "#eaecf0",
},

dropdownItem: {
  fontSize: 15,
  fontWeight: "600",
  color: "#101828",
},

dropdownSubItem: {
  fontSize: 13,
  color: "#667085",
  marginTop: 4,
},
});
