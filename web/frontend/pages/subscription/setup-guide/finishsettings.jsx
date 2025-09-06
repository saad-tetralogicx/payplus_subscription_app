import { Card, Layout, Page } from '@shopify/polaris';
import React, { useState } from 'react';

const tasksList = [
  {
    id: 'task-1',
    title: 'Enable Back in Stock',
    description: 'Go to settings to enable this feature.',
    helpText: 'Back-in-stock alerts bring customers back to finish purchases.',
  },
  {
    id: 'task-2',
    title: 'Enable Email Notifications',
    description: 'Set up email templates for alerts.',
    helpText: 'Emails notify customers when items are back in stock.',
  },
];

const FinishSettings = () => {
  const [selectedTask, setSelectedTask] = useState(null);

  const handleTaskClick = (taskId) => {
    setSelectedTask(taskId);
  };

  return (
    <Page title='Setup Tasks' fullWidth>
        
            <Layout>
                 <Layout.Section>
                    <Card>
                        sadd
                    </Card>
                 </Layout.Section>
            </Layout>
        
    </Page>
 
  );
};

export default FinishSettings;
