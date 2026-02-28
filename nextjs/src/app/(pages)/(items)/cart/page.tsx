import { getItemServerAction } from '@/app/actions/itemActions/getItemServerAction';
import CartClient from './cartClient';
import { getCart, getDeliveryCompanyServerAction, getLikeDeliveryServerAction } from '../action';

export default async function Home() {
  const [cartItems, recommendations, deliveryCompanies, likeDelivery] = await Promise.all([
    getCart(),
    getItemServerAction(),
    getDeliveryCompanyServerAction(),
    getLikeDeliveryServerAction(),
  ]);

  return (
    <CartClient
      initialCartItems={cartItems}
      initialRecommendations={recommendations}
      initialDeliveryCompanies={deliveryCompanies}
      initialLikeDelivery={likeDelivery}
    />
  );
}
