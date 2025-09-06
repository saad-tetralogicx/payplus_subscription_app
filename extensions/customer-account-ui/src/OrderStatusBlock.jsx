import {
  Button,
  reactExtension,
  useApi,
  useExtensionApi,
} from '@shopify/ui-extensions-react/customer-account';
import { useEffect, useState,useCallback } from 'react';

export default reactExtension(
  'customer-account.order.action.menu-item.render',
  async () => <MenuActionItemExtension />
);

function MenuActionItemExtension() {
  const { orderId, i18n } = useExtensionApi(
    'BuyerSubscriptionsExtensionTarget.OrderActionMenuItem'
  );
  const { authenticatedAccount } = useApi('customer-account.page.render');

  const [extensionUrl, setExtensionUrl] = useState('');

  const customerId = authenticatedAccount?.customer?.current?.id;
  const numericOrderId = parseInt(orderId.split('/').pop() || '', 10);

  // staging url
  const API_URL = "https://phpstack-1443252-5402756.cloudwaysapps.com/api/";
  const appIconUrl = "https://phpstack-1443252-5402756.cloudwaysapps.com/web/public/icons/";

  //   production url
  // const API_URL = 'https://app.recurlo.app/api/'
  // const appIconUrl = 'https://app.recurlo.app/web/public/icons/'

  useEffect(() => {
    if (!numericOrderId || !customerId) return;

    const fetchSubscriptions = async () => {
      try {
        const res = await fetch(
          `${API_URL}customer-advanced-account-order-subscriptions?order_id=${numericOrderId}&customer_id=${customerId}`
        );
        const json = await res.json();
        const contracts = json?.orderWithContracts?.line_items || [];

        if (contracts.length === 0) return;

        const firstContract = contracts[0];
        const contractId = parseInt(
          firstContract?.shopify_contract_id?.split('/').pop() || '',
          10
        );

        // const url =
        //   contracts.length > 1
        //     ? 'extension:customer-account-subscriptions/'
        //     : `extension:customer-account-subscriptions/subscriptions/${contractId}`;

        const url = `extension:customer-account-subscriptions/subscriptions/${contractId}`;

        setExtensionUrl(url);
      } catch (err) {
        console.error('Failed to fetch subscriptions:', err);
      }
    };

    fetchSubscriptions();
  }, [numericOrderId, customerId]);



  if (!extensionUrl) return null;



  return (
    <Button to={extensionUrl}>
      {i18n.translate('manageSubscriptions.singular')}
    </Button>
  );
}
