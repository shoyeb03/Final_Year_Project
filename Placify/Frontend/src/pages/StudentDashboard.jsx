import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Button, 
  Alert, 
  Form, 
  Image,
  Offcanvas,
  Nav,
  Navbar
} from "react-bootstrap";
import { 
  FaSignOutAlt, 
  FaBell, 
  FaCalendarAlt, 
  FaLightbulb,
  FaBars,
  FaUserEdit,
  FaHome,
  FaBook,
  FaChartLine
} from "react-icons/fa";

const StudentDashboard = () => {
  const [skillsData, setSkillsData] = useState({ skills: [], aggregate: "" });
  const [message, setMessage] = useState({ type: "", text: "" });
  const [profilePic, setProfilePic] = useState("");
  const [showDrawer, setShowDrawer] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const storedProfilePic = localStorage.getItem("profilePic");
    if (storedProfilePic) {
      // Check if it's already a full URL
      setProfilePic(storedProfilePic.startsWith("http") 
        ? storedProfilePic 
        : `http://localhost:5000${storedProfilePic}`);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSkillsData(prev => ({
      ...prev,
      [name]: name === "skills" ? value.split(",").map(skill => skill.trim()) : value
    }));
  };

  const handleSaveSkills = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setMessage({ type: "danger", text: "Unauthorized! Please login again." });
        return;
      }

      const res = await axios.post(
        "http://localhost:5000/api/student/add-skills",
        {
          skills: skillsData.skills,
          aggregate: Number(skillsData.aggregate),
        },
        {
          headers: { 
            Authorization: `Bearer ${token}`, 
            "Content-Type": "application/json" 
          },
        }
      );

      if (res.data.success) {
        setMessage({ type: "success", text: "Profile updated successfully!" });
        setIsEditing(false);
        setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      } else {
        setMessage({ type: "danger", text: res.data.message || "Failed to update profile." });
      }
    } catch (error) {
      setMessage({ 
        type: "danger", 
        text: error.response?.data?.message || "Server error. Try again later." 
      });
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/auth");
  };

  const toggleEdit = () => {
    setIsEditing(!isEditing);
    setShowDrawer(false);
  };

  return (
    <>
      {/* Navigation Bar */}
      <Navbar bg="light" expand="lg" className="shadow-sm mb-4">
        <Container fluid>
          <div className="d-flex align-items-center">
            <Button
              variant="outline-primary"
              onClick={() => setShowDrawer(true)}
              className="me-3"
            >
              <FaBars />
            </Button>
            {/* <Navbar.Brand className="fw-bold m-0">Student Dashboard</Navbar.Brand> */}
          </div>
          
          <div className="d-flex align-items-center">
            {profilePic && (
              <Image
                src={profilePic}
                roundedCircle
                width={40}
                height={40}
                className="me-3"
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/40";
                }}
              />
            )}
            {/* <Button variant="danger" onClick={handleLogout}>
              <FaSignOutAlt className="me-2" /> Logout
            </Button> */}
          </div>
        </Container>
      </Navbar>

      {/* Drawer Menu */}
      <Offcanvas
        show={showDrawer}
        onHide={() => setShowDrawer(false)}
        style={{ width: "250px" }}
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>Student Menu</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="p-0">
          <Nav className="flex-column">
            <Nav.Link onClick={() => {
              navigate("/student-dashboard");
              setShowDrawer(false);
            }} className="py-3 px-3 border-bottom">
              <FaHome className="me-2" /> Dashboard
            </Nav.Link>
            <Nav.Link onClick={toggleEdit} className="py-3 px-3 border-bottom">
              <FaUserEdit className="me-2" /> 
              {isEditing ? "View Profile" : "Edit Profile"}
            </Nav.Link>
            <Nav.Link onClick={() => {
              navigate("/student/view-schedule-jobs");
              setShowDrawer(false);
            }} className="py-3 px-3 border-bottom">
              <FaCalendarAlt className="me-2" /> Schedule & Jobs
            </Nav.Link>
            <Nav.Link onClick={() => {
              navigate("/student/view-notifications");
              setShowDrawer(false);
            }} className="py-3 px-3 border-bottom">
              <FaBell className="me-2" /> Notifications
            </Nav.Link>
            <Nav.Link onClick={() => {
              navigate("/student/recommended-skills");
              setShowDrawer(false);
            }} className="py-3 px-3 border-bottom">
              <FaLightbulb className="me-2" /> Recommended Skills
            </Nav.Link>
          </Nav>
        </Offcanvas.Body>
      </Offcanvas>

      <Container className="mb-5">
        <Row className="justify-content-center">
          <Col md={8}>
            <Card className="shadow-lg p-4">
              <Card.Body>
                {message.text && (
                  <Alert variant={message.type} onClose={() => setMessage({ type: "", text: "" })} dismissible>
                    {message.text}
                  </Alert>
                )}

                <h4 className="text-dark text-center mb-4">
                  {isEditing ? "Edit Your Profile" : "Your Profile"}
                </h4>

                {isEditing ? (
                  <Form onSubmit={handleSaveSkills} className="border p-4 rounded">
                    <Form.Group className="mb-3">
                      <Form.Label>Skills (comma-separated)</Form.Label>
                      <Form.Control
                        type="text"
                        name="skills"
                        value={skillsData.skills.join(", ")}
                        onChange={handleChange}
                        required
                        placeholder="e.g., JavaScript, React, Python"
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Aggregate (%)</Form.Label>
                      <Form.Control
                        type="number"
                        name="aggregate"
                        value={skillsData.aggregate}
                        onChange={handleChange}
                        required
                        min="0"
                        max="100"
                        step="0.01"
                      />
                    </Form.Group>

                    <div className="d-grid gap-2">
                      <Button variant="primary" type="submit">
                        Save Changes
                      </Button>
                      <Button 
                        variant="outline-secondary" 
                        onClick={() => setIsEditing(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </Form>
                ) : (
                  <Card className="border p-4">
                    <div className="mb-3">
                      <strong>Skills:</strong> 
                      <div>
                        {skillsData.skills.length > 0 
                          ? skillsData.skills.join(", ") 
                          : "No skills added yet"}
                      </div>
                    </div>
                    <div>
                      <strong>Aggregate:</strong> {skillsData.aggregate || "Not specified"}%
                    </div>
                  </Card>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default StudentDashboard;