import {certificationScopedLink} from '../../lib/certificationNavigation';
import React from 'react';
import {Link, type LinkProps, useLocation} from 'react-router-dom';
import {trainerDestination} from '../../lib/trainerNavigation';

export function WorkspaceLink({to, ...props}: LinkProps) {
  const location = useLocation();
  if(typeof to==='string'){const scoped=certificationScopedLink(to,location.pathname);if(scoped!==to)return <Link to={scoped} {...props}/>;}
  if (!location.pathname.startsWith('/trainer/') || typeof to !== 'string' || (!to.startsWith('/') || to.startsWith('//'))) return <Link to={to} {...props}/>;
  const target = trainerDestination(to);
  const batch = new URLSearchParams(location.search).get('batch') || location.pathname.match(/\/trainer\/batches\/([^/]+)/)?.[1];
  const url = new URL(target, 'https://workspace.invalid');
  if (batch && !url.searchParams.has('batch') && /^\/trainer\/(library|certifications|roadmap)(\/|$)/.test(url.pathname)) url.searchParams.set('batch', batch);
  return <Link to={url.pathname + url.search + url.hash} {...props}/>;
}
