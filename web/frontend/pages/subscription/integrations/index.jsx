import { useAppBridge, useNavigate } from "@shopify/app-bridge-react";
import {
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  Card,
  Connected,
  Grid,
  InlineGrid,
  InlineStack,
  Layout,
  Link,
  List,
  Modal,
  Page,
  Select,
  SkeletonBodyText,
  SkeletonDisplayText,
  SkeletonPage,
  SkeletonThumbnail,
  Spinner,
  Text,
  TextField,
  Thumbnail,
  Toast,
} from "@shopify/polaris";
import React, { useCallback, useContext, useEffect, useState } from "react";
import { getSessionToken } from "@shopify/app-bridge/utilities";
import axios from "axios";
import klaviyo from "../../../assets/klaviyo.webp";
import Slack from "../../../assets/Slack.svg";
import ShopifyFlow from "../../../assets/ShopifyFlow.webp";
import SendGrid from "../../../assets/SendGrid.png";
import Omnisend from "../../../assets/Omnisend.png";
import Mailchimp from "../../../assets/mailchimp.svg";
import Sendpulse from "../../../assets/sendpulse.svg";
import Brevo from "../../../assets/Brevo.jpeg";
import Zendesk from "../../../assets/Zendesk.jpeg";
import Gorgias from "../../../assets/Gorgias.jpeg";
import { AppContext } from "../../../components";
import { Knob } from "../../../components/Knob";
import BreadCrumbs from "../../../components/BreadCrumbs";
import { EditMajor } from "@shopify/polaris-icons";

function LoadingSkeleton() {
  return (
    <SkeletonPage>
      <Layout>
        <Layout.Section>
          <Grid
            gap={{
              xs: "1rem",
              sm: "1rem",
              md: "1rem",
              lg: "1rem",
              xl: "1rem",
            }}
          >
            {[...Array(6)].map((_, index) => (
              <Grid.Cell key={index} columnSpan={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 4 }}>
                <Card>
                  <BlockStack gap="400">
                    <BlockStack gap="400">
                      <InlineStack gap="300" wrap={false} blockAlign="center">
                        <SkeletonThumbnail />
                        <SkeletonBodyText lines={1} />
                      </InlineStack>
                      <SkeletonBodyText lines={2} />
                    </BlockStack>
                    <SkeletonDisplayText />
                  </BlockStack>
                </Card>
              </Grid.Cell>
            ))}
          </Grid>
        </Layout.Section>
      </Layout>
    </SkeletonPage>
  );
}

export default function Integration() {
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toggleData, setToggleData] = useState(true);
  const [activeModal, setActiveModal] = useState(null);
  const [formData, setFormData] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalSettings, setGeneralSettings] = useState(null);
  const [gorgiasUsers, setGorgiasUsers] = useState([]);

  const integrations = [
    {
      id: "klaviyo",
      name: "Klaviyo",
      type: "Email Marketing & SMS",
      description: (
        <>
          Grow faster and more efficiently with email, SMS, reviews, and more—powered by your customer data.{" "}
          {/*<Link*/}
          {/*  url="https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/integrations"*/}
          {/*  removeUnderline={false}*/}
          {/*  monochrome={"6d7175"}*/}
          {/*  external={"6d7175"}*/}
          {/*  target="_blank"*/}
          {/*>*/}
          {/*  User guide*/}
          {/*</Link>*/}
        </>
      ),
      icon: klaviyo,
      connected: generalSettings?.klaviyo_api_keys ? true : false,
      klaviyo_api_keys: generalSettings?.klaviyo_api_keys || "",
      status: generalSettings?.klaviyo_status || "",
      modalDescription: (
        <Text as="span" variant="bodyMd">
          {`To find your Private API Key in Klaviyo, navigate to `}
          <Text as="span" variant="bodyMd" fontWeight="medium">
            Account &gt; Settings &gt; Account &gt; API Keys
          </Text>
          {`. Copy the API Key and enter it here.`}
        </Text>
      ),

      fields: [{ name: "klaviyoId", label: "Private API Key", type: "text" }],
    },
    {
      id: "slack",
      name: "Slack",
      type: "Team Communication & Alerts",
      description:
        "Improve collaboration and efficiency with real-time updates, automation, and notifications in Slack.",
      icon: Slack,
      connected: generalSettings?.slack_webhook_url ? true : false,
      slack_api_token: generalSettings?.slack_access_token || "",
      status: generalSettings?.slack_status || "",
    },
    {
      id: "shopify_flow",
      name: "Shopify Flow",
      type: "Automate Tasks",
      description:
        "Shopify Flow empowers you to build custom automations that help you run your business more efficiently.",
      icon: ShopifyFlow,
      status: generalSettings?.shopify_flow_status || "",
    },
    {
      id: "sendgrid",
      name: "Sendgrid",
      type: "Email Marketing",
      description:
        "SendGrid helps you deliver transactional and marketing emails with reliability, scalability, and in-depth analytics.",
      icon: SendGrid,
      connected: generalSettings?.sendgrid_api_keys ? true : false,
      sendgrid_api_keys: generalSettings?.sendgrid_api_keys || "",
      status: generalSettings?.sendgrid_status || "",
      modalDescription: (
        <Text as="span" variant="bodyMd">
          {`To locate your API Key in SendGrid, go to `}
          <Text as="span" variant="bodyMd" fontWeight="medium">
            Settings &gt; API Keys
          </Text>
          {`, create a new API Key, and copy it.`}
        </Text>
      ),
      fields: [{ name: "sendgridKey", label: "API Key", type: "text" }],
    },
    {
      id: "omnisend",
      name: "Omnisend",
      type: "Email Marketing",
      description:
        "Omnisend is a marketing automation platform for ecommerce businesses, focusing on email and SMS marketing.",
      icon: Omnisend,
      connected: generalSettings?.omnisend_api_keys ? true : false,
      omnisend_api_keys: generalSettings?.omnisend_api_keys || "",
      status: generalSettings?.omnisend_status || "",
      modalDescription: (
        <Text as="span" variant="bodyMd">
          {`To retrieve your API Key in Omnisend, go to `}
          <Text as="span" variant="bodyMd" fontWeight="medium">
            Account &gt; Store settings &gt; API
          </Text>
          {`, create a new API Key, and copy it.`}
        </Text>
      ),
      fields: [{ name: "omnisendApiKey", label: "API Key", type: "text" }],
    },
    {
      id: "mailchimp",
      name: "Mailchimp",
      type: "Email Marketing",
      description: "Mailchimp Will Help You Launch, Grow, And Build Your Business, No Matter The Size.",
      icon: Mailchimp,
      connected: generalSettings?.mailchimp_api_key && generalSettings?.mailchimp_audience_id ? true : false,
      mailchimp_api_key: generalSettings?.mailchimp_api_key || "",
      mailchimp_audience_id: generalSettings?.mailchimp_audience_id || "",
      status: generalSettings?.mailchimp_status || "",
      modalDescription: (
        <List>
          <List.Item>
            <Text as="span" variant="bodyMd">
              {`Find your API Key in Mailchimp by going to `}
              <Text as="span" variant="bodyMd" fontWeight="medium">
                Account &gt; Account & billing &gt; Extras &gt; API Keys
              </Text>
              {`. Create a new API Key and copy it.`}
            </Text>
          </List.Item>
          <List.Item>
            <Text as="span" variant="bodyMd">
              {`Locate your Audience ID in Mailchimp by navigating to `}
              <Text as="span" variant="bodyMd" fontWeight="medium">
                Audience &gt; All contacts &gt; Settings
              </Text>
              {`, then copy the Audience ID.`}
            </Text>
          </List.Item>
        </List>
      ),
      fields: [
        { name: "mailchimpApiKey", label: "API Key", type: "text" },
        { name: "mailchimpAudienceId", label: "Audience ID", type: "text" },
      ],
    },
    {
      id: "sendpulse",
      name: "SendPulse",
      type: "Email & SMS Marketing Automation",
      description:
        "SendPulse is an omnichannel marketing automation platform that helps businesses engage customers through email, SMS, chatbots, and push notifications.",
      icon: Sendpulse,
      connected: generalSettings?.sendpulse_id && generalSettings?.sendpulse_secret ? true : false,
      sendpulse_id: generalSettings?.sendpulse_id || "",
      sendpulse_secret: generalSettings?.sendpulse_secret || "",
      sendpulse_sender_name: generalSettings?.sendpulse_sender_name || "",
      status: generalSettings?.sendpulse_status || "",
      modalDescription: (
        <List>
          <List.Item>
            <Text as="span" variant="bodyMd">
              {`Find your API credentials in SendPulse by navigating to `}
              <Text as="span" variant="bodyMd" fontWeight="medium">
                Account Settings &gt; API
              </Text>
              {`. Generate a new API ID and Secret, then copy them.`}
            </Text>
          </List.Item>
        </List>
      ),
      fields: [
        { name: "sendpulseId", label: "ID", type: "text" },
        { name: "sendpulseSecret", label: "Secret Key", type: "text" },
        { name: "sendpulseSenderName", label: "Sender name", type: "text" },
      ],
    },
    {
      id: "brevo",
      name: "Brevo",
      type: "Email & SMS Marketing Automation",
      description:
        "Brevo (formerly Sendinblue) is a marketing automation platform that enables businesses to manage email campaigns, SMS marketing, transactional emails, and customer relationships.",
      icon: Brevo,
      connected: generalSettings?.brevo_api_key && generalSettings?.brevo_sender_name ? true : false,
      brevo_api_key: generalSettings?.brevo_api_key || "",
      brevo_sender_name: generalSettings?.brevo_sender_name || "",
      status: generalSettings?.brevo_status || "",
      modalDescription: (
        <List>
          <List.Item>
            <Text as="span" variant="bodyMd">
              {`Find your API credentials in Brevo by navigating to `}
              <Text as="span" variant="bodyMd" fontWeight="medium">
                SMTP & API &gt; API Keys
              </Text>
              {`. Generate a new API Key and copy it.`}
            </Text>
          </List.Item>
        </List>
      ),
      fields: [
        { name: "brevoApiKey", label: "API Key", type: "text" },
        { name: "brevoSenderName", label: "Sender name", type: "text" },
      ],
    },
    {
      id: "gorgias",
      name: "Gorgias",
      type: "Customer Support & Help Desk",
      description:
        "Gorgias is a customer support platform designed for ecommerce, helping businesses manage tickets and customer interactions efficiently.",
      icon: Gorgias,
      connected:
        generalSettings?.gorgias_domain && generalSettings?.gorgias_email && generalSettings?.gorgias_api_keys
          ? true
          : false,
      gorgias_domain: generalSettings?.gorgias_domain || "",
      gorgias_email: generalSettings?.gorgias_email || "",
      gorgias_api_keys: generalSettings?.gorgias_api_keys || "",
      gorgias_ticket_sender_id: generalSettings?.gorgias_ticket_sender_id.toString() || "",
      gorgias_from_email: generalSettings?.gorgias_from_email || "",
      gorgias_from_sender_name: generalSettings?.gorgias_from_sender_name || "",
      status: generalSettings?.gorgias_status || "",
      modalDescription: (
        <List>
          <List.Item>
            <Text as="span" variant="bodyMd">
              {`Find your API credentials in Gorgias by navigating to `}
              <Text as="span" variant="bodyMd" fontWeight="medium">
                Settings &gt; You &gt; REST API
              </Text>
              {`. Generate a new API Key and copy it.`}
            </Text>
          </List.Item>
        </List>
      ),
      fields: [
        { name: "gorgiasDomain", label: "Base API URL", type: "text" },
        { name: "gorgiasEmail", label: "Username (your email address)", type: "text" },
        { name: "gorgiasApiKey", label: "Password (API Key)", type: "text" },
        { name: "gorgiasTicketSenderId", label: "Ticket Sender ID", type: "select" },
        { name: "gorgiasFromEmail", label: "From Email", type: "text", disabled: false },
        { name: "gorgiasFromSenderName", label: "From Sender Name", type: "text", disabled: false },
      ],
    },
    {
      id: "zendesk",
      name: "Zendesk",
      type: "Customer Support & Help Desk",
      description:
        "Zendesk is a customer service and support platform that helps businesses manage customer inquiries, tickets, and interactions across multiple channels.",
      icon: Zendesk,
      connected:
        generalSettings?.zendesk_domain && generalSettings?.zendesk_email && generalSettings?.zendesk_api_key
          ? true
          : false,
      zendesk_domain: generalSettings?.zendesk_domain || "",
      zendesk_email: generalSettings?.zendesk_email || "",
      zendesk_api_key: generalSettings?.zendesk_api_key || "",
      status: generalSettings?.zendesk_status || "",
      modalDescription: (
        <List>
          <List.Item>
            <Text as="span" variant="bodyMd">
              {`Find your API credentials in Zendesk by navigating to `}
              <Text as="span" variant="bodyMd" fontWeight="medium">
                Settings &gt; Go to Admin Center &gt; Apps and Integrations &gt; APIs &gt; Zendesk API
              </Text>
              {`. Generate a new API Key and copy it.`}
            </Text>
          </List.Item>
        </List>
      ),
      fields: [
        { name: "zendeskDomain", label: "Domain", type: "text" },
        { name: "zendeskEmail", label: "Email", type: "text" },
        { name: "zendeskApiKey", label: "API Key", type: "text" },
      ],
    },
  ];

  const toggleErrorMsgActive = useCallback(() => setErrorToast((errorToast) => !errorToast), []);
  const toggleSuccessMsgActive = useCallback(() => setSuccessToast((successToast) => !successToast), []);

  const toastErrorMsg = errorToast ? <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} /> : null;

  const toastSuccessMsg = successToast ? <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} /> : null;

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const fetchData = async () => {
    try {
      const sessionToken = await getSessionToken(appBridge);
      const response = await axios.get(`${apiUrl}klaviyo-settings`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { setting } = response?.data;
      setGeneralSettings(setting || null);
    } catch (error) {
    } finally {
      setLoading(false);
      setToggleData(false);
      setBtnLoading(false);
      setActiveModal(null);
      setFormData({});
    }
  };

  useEffect(() => {
    if (toggleData) {
      fetchData();
    }
  }, [toggleData]);

  const handleConnect = (integrationId) => {
    setActiveModal(integrationId);
    setFieldErrors({}); // Clear field errors when opening a modal
  };

  const handleEdit = (integrationId) => {
    const integration = integrations.find((int) => int.id === integrationId);

    if (integration) {
      setFormData({
        ...formData,
        klaviyoId: integration.klaviyo_api_keys || "",
        sendgridKey: integration.sendgrid_api_keys || "",
        mailchimpApiKey: integration.mailchimp_api_key || "",
        mailchimpAudienceId: integration.mailchimp_audience_id || "",
        omnisendApiKey: integration.omnisend_api_keys || "",
        sendpulseId: integration.sendpulse_id || "",
        sendpulseSecret: integration.sendpulse_secret || "",
        sendpulseSenderName: integration.sendpulse_sender_name || "",
        brevoApiKey: integration.brevo_api_key || "",
        brevoSenderName: integration.brevo_sender_name || "",
        zendeskDomain: integration.zendesk_domain || "",
        zendeskEmail: integration.zendesk_email || "",
        zendeskApiKey: integration.zendesk_api_key || "",
        gorgiasDomain: integration.gorgias_domain || "",
        gorgiasEmail: integration.gorgias_email || "",
        gorgiasApiKey: integration.gorgias_api_keys || "",
        gorgiasTicketSenderId: integration.gorgias_ticket_sender_id || "",
        gorgiasFromEmail: integration.gorgias_from_email || "",
        gorgiasFromSenderName: integration.gorgias_from_sender_name || "",
      });
    }

    setActiveModal(integrationId);
    setFieldErrors({});
  };

  const handleStatusChange = async (integrationStatus, integrationId) => {
    setBtnLoading((prev) => ({
      ...prev,
      [integrationId]: true,
    }));

    try {
      const sessionToken = await getSessionToken(appBridge);
      const status = integrationStatus ? 0 : 1;

      const payload = {
        klaviyo: { klaviyo_status: status },
        slack: { slack_status: status },
        shopify_flow: { shopify_flow_status: status },
        sendgrid: { sendgrid_status: status },
        mailchimp: { mailchimp_status: status },
        omnisend: { omnisend_status: status },
        sendpulse: { sendpulse_status: status },
        brevo: { brevo_status: status },
        zendesk: { zendesk_status: status },
        gorgias: { gorgias_status: status },
      }[integrationId];

      const endPoint = {
        klaviyo: "klaviyo-status",
        slack: "slack-status",
        shopify_flow: "shopify-flow-status",
        sendgrid: "sendgrid-status",
        mailchimp: "mailchimp-status",
        omnisend: "omnisend-status",
        sendpulse: "sendpulse-status",
        brevo: "brevo-status",
        zendesk: "zendesk-status",
        gorgias: "gorgias-status",
      }[integrationId];

      const response = await axios.post(`${apiUrl}${endPoint}`, payload, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status == "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setToggleData(true);
      } else {
        setBtnLoading(false);
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleCloseModal = () => {
    setActiveModal(null);
    setFieldErrors({});
    setGorgiasUsers([]);
  };

  const handleInputChange = (fieldName, value) => {
    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));
    setFieldErrors((prevErrors) => ({
      ...prevErrors,
      [fieldName]: "", // Clear error when the user types
    }));

    // If ticket sender ID changes, update the email and sender name
    if (fieldName === "gorgiasTicketSenderId" && gorgiasUsers?.length > 0) {
      const selectedUser = gorgiasUsers.find((user) => user.id === parseInt(value));
      if (selectedUser) {
        setFormData((prevData) => ({
          ...prevData,
          gorgiasFromEmail: selectedUser.email || "",
          gorgiasFromSenderName: selectedUser.name || "",
        }));
      }
    }
  };

  const fetchGorgiasUsers = async (integrationId) => {
    if (integrationId !== "gorgias") return;

    setBtnLoading((prev) => ({ ...prev, [integrationId]: true }));
    try {
      const sessionToken = await getSessionToken(appBridge);
      const payload = {
        gorgias_domain: formData.gorgiasDomain,
        gorgias_email: formData.gorgiasEmail,
        gorgias_api_keys: formData.gorgiasApiKey,
      };

      const response = await axios.post(`${apiUrl}gorgias-users-list`, payload, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });

      if (response?.data?.status === "success" && response?.data?.users) {
        setGorgiasUsers(response.data.users);
      } else {
        setErrorToast(true);
        setToastMsg(response?.data?.message || "Failed to fetch Gorgias users");
      }
    } catch (error) {
      setErrorToast(true);
      setToastMsg("Error fetching Gorgias users");
    } finally {
      setBtnLoading((prev) => ({ ...prev, [integrationId]: false }));
    }
  };

  const handleConfirmConnect = async (integrationId) => {
    const requiredFields =
      integrations
        .find((integration) => integration.id === integrationId)
        ?.fields.filter((field) => ["gorgiasDomain", "gorgiasEmail", "gorgiasApiKey"].includes(field.name)) || [];
    const newFieldErrors = requiredFields.reduce((errors, field) => {
      if (!formData[field.name]) {
        errors[field.name] = `${field.label} is required`;
      }
      return errors;
    }, {});

    if (Object.keys(newFieldErrors).length) {
      setFieldErrors(newFieldErrors);
      return;
    }

    if (integrationId === "gorgias" && gorgiasUsers.length === 0) {
      await fetchGorgiasUsers(integrationId);
      return;
    }

    setBtnLoading((prev) => ({ ...prev, [integrationId]: true }));

    try {
      const sessionToken = await getSessionToken(appBridge);

      const payload = {
        klaviyo: { klaviyo_api_keys: formData?.klaviyoId },
        sendgrid: { sendgrid_api_keys: formData?.sendgridKey },
        mailchimp: {
          mailchimp_api_key: formData?.mailchimpApiKey,
          mailchimp_audience_id: formData?.mailchimpAudienceId,
        },
        omnisend: { omnisend_api_keys: formData?.omnisendApiKey },
        sendpulse: {
          sendpulse_id: formData?.sendpulseId,
          sendpulse_secret: formData?.sendpulseSecret,
          sendpulse_sender_name: formData?.sendpulseSenderName,
        },
        brevo: { brevo_api_key: formData?.brevoApiKey, brevo_sender_name: formData?.brevoSenderName },
        zendesk: {
          zendesk_domain: formData?.zendeskDomain,
          zendesk_email: formData?.zendeskEmail,
          zendesk_api_key: formData?.zendeskApiKey,
        },
        gorgias: {
          gorgias_domain: formData.gorgiasDomain,
          gorgias_email: formData.gorgiasEmail,
          gorgias_api_keys: formData.gorgiasApiKey,
          gorgias_ticket_sender_id: formData.gorgiasTicketSenderId,
          gorgias_from_email: formData.gorgiasFromEmail,
          gorgias_from_sender_name: formData.gorgiasFromSenderName,
        },
      }[integrationId];

      const endPoint = {
        klaviyo: "klaviyo-api-save",
        sendgrid: "sendgrid-api-save",
        mailchimp: "mailchimp-api-save",
        sendpulse: "sendpulse-api-save",
        brevo: "brevo-api-save",
        zendesk: "zendesk-api-save",
        gorgias: "gorgias-api-save",
      }[integrationId];

      if (!payload || !endPoint) throw new Error("Invalid integration ID");

      const response = await axios.post(`${apiUrl}${endPoint}`, payload, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });

      if (response?.data?.status == "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setToggleData(true);
      } else {
        setBtnLoading(false);
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  // ---------------------------- SLACK ----------------------------

  const handleConnectSlack = async (btnLoading) => {
    setBtnLoading((prev) => {
      let toggleId;
      if (prev[btnLoading]) {
        toggleId = { [btnLoading]: false };
      } else {
        toggleId = { [btnLoading]: true };
      }
      return { ...toggleId };
    });
    try {
      let sessionToken = await getSessionToken(appBridge);
      const response = await axios.post(`${apiUrl}connect-slack`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        window.open(response?.data?.url);
      } else {
        setErrorToast(true);
        setToastMsg(response?.data.message);
      }
      setBtnLoading(false);
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const handleDiscnnectSlack = async (btnLoading) => {
    setBtnLoading((prev) => {
      let toggleId;
      if (prev[btnLoading]) {
        toggleId = { [btnLoading]: false };
      } else {
        toggleId = { [btnLoading]: true };
      }
      return { ...toggleId };
    });
    try {
      let sessionToken = await getSessionToken(appBridge);
      const response = await axios.post(`${apiUrl}disconnect-slack-app`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status === "success") {
        setToggleData(true);
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
        setDisconnectedModal(false);
      } else {
        setErrorToast(true);
        setToastMsg(response?.data.message);
      }
    } catch (error) {
      setBtnLoading(false);
    }
  };

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Integrations", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {loading ? (
        <LoadingSkeleton />
      ) : (
        <Page title="Integrations">
          <Layout>
            <Layout.Section>
              <Grid gap={{ xs: "1rem", sm: "1rem", md: "1rem", lg: "1rem", xl: "1rem" }}>
                {integrations?.map((integration) => (
                  <IntegrationCard
                    key={integration?.id}
                    integration={integration}
                    onConnect={handleConnect}
                    handleEdit={handleEdit}
                    btnLoading={btnLoading}
                    handleStatusChange={handleStatusChange}
                    handleConnectSlack={handleConnectSlack}
                    handleDiscnnectSlack={handleDiscnnectSlack}
                  />
                ))}
              </Grid>
            </Layout.Section>
            <Layout.Section></Layout.Section>
            {integrations?.map((integration) => (
              <IntegrationModal
                key={integration?.id}
                integration={integration}
                active={activeModal === integration?.id}
                onClose={handleCloseModal}
                onConnect={handleConfirmConnect}
                formData={formData}
                onInputChange={handleInputChange}
                fieldErrors={fieldErrors} // Pass field errors to the modal
                btnLoading={btnLoading}
                gorgiasUsers={gorgiasUsers}
              />
            ))}
          </Layout>
          {toastSuccessMsg}
          {toastErrorMsg}
        </Page>
      )}
    </>
  );
}

function IntegrationCard({
  integration,
  onConnect,
  handleEdit,
  btnLoading,
  handleStatusChange,
  handleConnectSlack,
  handleDiscnnectSlack,
}) {
  const navigate = useNavigate();
  return (
    <Grid.Cell columnSpan={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 4 }}>
      <Card>
        <BlockStack gap={"400"}>
          <BlockStack gap={"200"}>
            <InlineGrid columns="auto 1fr" gap="300">
              <div className="AppItem">
                <img src={integration?.icon} width={60} height={60} />
              </div>
              <InlineStack align="space-between" blockAlign="start">
                <BlockStack align="center" gap="100">
                  <Text variant="headingMd" as="h6">
                    {integration?.name}
                  </Text>
                  <Text variant="bodySm" as="p">
                    {integration?.type}
                  </Text>
                </BlockStack>
                <ButtonGroup>
                  {integration?.id === "slack" && integration?.connected && (
                    <Button
                      size="medium"
                      textAlign="center"
                      loading={btnLoading["Disconnect_Slack"]}
                      onClick={() => handleDiscnnectSlack("Disconnect_Slack")}
                    >
                      Disconnect
                    </Button>
                  )}
                  {integration?.connected && (
                    <Button
                      size="medium"
                      textAlign="center"
                      icon={EditMajor}
                      onClick={() => {
                        integration?.id === "slack"
                          ? navigate("/subscription/integrations/slack-notification")
                          : handleEdit(integration?.id);
                      }}
                    />
                  )}
                </ButtonGroup>
              </InlineStack>
            </InlineGrid>
            <Text variant="bodyMd" as="p">
              {integration?.description}
            </Text>
          </BlockStack>
          {integration?.id !== "shopify_flow" ? (
            <InlineStack align="space-between" gap="200" blockAlign="center">
              {integration?.connected ? (
                btnLoading[integration?.id] ? (
                  <Box paddingInlineStart={"150"}>
                    <Spinner size="small" />
                  </Box>
                ) : (
                  <Knob
                    selected={!!integration?.status}
                    ariaLabel="Status"
                    onClick={() => {
                      handleStatusChange(!!integration?.status, integration?.id);
                    }}
                  />
                )
              ) : (
                <Button
                  variant="primary"
                  size="medium"
                  textAlign="center"
                  loading={integration?.id === "slack" ? btnLoading[integration?.id] : false}
                  onClick={() => {
                    integration?.id === "slack" ? handleConnectSlack(integration?.id) : onConnect(integration?.id);
                  }}
                >
                  Connect
                </Button>
              )}
            </InlineStack>
          ) : (
            <InlineStack align="space-between" gap="200" blockAlign="center">
              {btnLoading[integration?.id] ? (
                <Box paddingInlineStart={"150"}>
                  <Spinner size="small" />
                </Box>
              ) : (
                <Knob
                  selected={!!integration?.status}
                  ariaLabel="Status"
                  onClick={() => {
                    handleStatusChange(!!integration?.status, integration?.id);
                  }}
                />
              )}
            </InlineStack>
          )}
        </BlockStack>
      </Card>
    </Grid.Cell>
  );
}

function IntegrationModal({
  integration,
  active,
  onClose,
  onConnect,
  formData,
  onInputChange,
  fieldErrors,
  btnLoading,
  gorgiasUsers,
}) {
  const handleSubmit = () => {
    onConnect(integration?.id);
  };

  const senderOptions = gorgiasUsers?.map((user) => ({
    label: `${user.name} (${user.email})`,
    value: user.id.toString(),
  }));

  const visibleFields =
    integration.id === "gorgias" && gorgiasUsers.length === 0
      ? integration?.fields?.filter((field) => ["gorgiasDomain", "gorgiasEmail", "gorgiasApiKey"].includes(field.name))
      : integration.fields;

  console.log("visibleFields", visibleFields);
  console.log("gorgiasUsers", gorgiasUsers);
  console.log("integration", integration);

  return (
    <Modal
      open={active}
      onClose={onClose}
      title={`${integration?.name} Integration`}
      primaryAction={{
        content: "Connect",
        loading: btnLoading[integration?.id],
        onAction: handleSubmit,
      }}
      secondaryActions={[
        {
          content: "Cancel",
          onAction: onClose,
        },
      ]}
    >
      <Modal.Section>
        <BlockStack gap="400">
          <p>{integration?.modalDescription}</p>
          {visibleFields?.map((field) =>
            field.type === "select" ? (
              <Select
                key={field.name}
                label={field.label}
                options={senderOptions}
                value={formData[field.name] || ""}
                onChange={(value) => onInputChange(field.name, value)}
                error={fieldErrors[field.name]}
                placeholder="Select a sender"
              />
            ) : (
              <TextField
                key={field.name}
                label={field.label}
                type={field.type}
                value={formData[field.name] || ""}
                onChange={(value) => onInputChange(field.name, value)}
                error={fieldErrors[field.name]}
                disabled={field.disabled}
              />
            ),
          )}
          <BlockStack gap="100">
            {integration?.events?.map((event) => (
              <InlineStack gap="200">
                <Text variant="bodyMd" as="h6" fontWeight="semibold">
                  {event.name}
                </Text>
                <Text variant="bodyMd" as="p">
                  {event.description}
                </Text>
              </InlineStack>
            ))}
          </BlockStack>
        </BlockStack>
      </Modal.Section>
    </Modal>
  );
}
