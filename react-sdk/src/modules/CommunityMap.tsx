import React, { useState, useCallback, useEffect } from 'react';
import type firebase from 'firebase/compat/app';
import {
  Loc,
  useAuth,
  MapParams,
  detectLocation,
  ObjectItem,
  ObjectItemComponentProps,
  Place,
  Story,
  Chat,
  leaveComment,
  voteUp,
  closeObject,
  useLoadObjects,
  PointingSegment,
  MapBounds,
  useLoadSingleObject,
  ProfileWidget,
  NavigationWidget,
  RenderAuthorCallback,
  Maps,
  MapsProps,
  MapItem,
  AuthProvider,
  MapStyle,
} from '..';
import { RenderAuthorProvider } from '../utils/renderAuthor';
import { CircularProgress } from '@mui/material';
import { CommunityDialog } from '../components/CommunityDialog';
import { CommunityMapTheme } from '../components/CommunityMapTheme';

const isDEV_ENV = process.env.NODE_ENV === 'development';

export interface RenderObjectCallbackProps {
  item: ObjectItem;
  currentUser: firebase.User | null;
  expanded: boolean;
  defaultOnClickHandler?: () => void;
}
export type RenderObjectCallback = (
  props: RenderObjectCallbackProps
) => React.JSX.Element | boolean | null;

export interface CommunityMapProps {
  // Center coordinates for controlled component
  center?: Loc;
  // Zoom for controlled component
  zoom?: number;

  // Provide loaded objects instead of relying on loading them automatically
  data?: ObjectItem[];

  // Initial coordinates
  defaultCenter?: Loc;
  // Initial zoom
  defaultZoom?: number;
  // Opt in to MapLibre URL hash synchronization, optionally under a named key
  hash?: MapsProps['hash'];

  // MapLibre style URL or style specification
  mapStyle?: MapStyle;

  // Pin icon showing the center of the map
  centerPin?: React.JSX.Element | null;

  profileWidget?: React.JSX.Element | null;

  navigationWidget?: React.JSX.Element | null;

  // Called initially and after moving the map or changing the zoom
  onChange?: (center: Loc, bounds: MapBounds, zoom: number) => void;

  // Detect user location automatically after start. Asks for permission to detect location.
  autolocate?: boolean;

  // Render the objects with custom styling and functionalities
  // return true to apply default behavior
  // return falsy value to prevent object from displaying
  renderObject?: RenderObjectCallback;

  // Allows to render custom element for author of posts or comments on variious places
  renderAuthor?: RenderAuthorCallback;

  // allows hiding default map zoom controls, default true
  showZoomControls?: boolean;

  onClickObject?: (objectItem: ObjectItem) => boolean | undefined | null;
  showObjectId?: string;
  onObjectModalClose?: () => void;

  // filter loading objects by origin
  filterOrigin?: string;
}

const CommunityMapImpl: React.FC<CommunityMapProps> = ({
  onChange,
  centerPin,
  center,
  data,
  zoom,
  defaultCenter,
  defaultZoom,
  hash,
  renderObject,
  renderAuthor,
  showZoomControls,
  profileWidget,
  navigationWidget,
  autolocate,
  filterOrigin,
  mapStyle,
  onClickObject,
  showObjectId: extShowObjectId,
  onObjectModalClose,
}) => {
  const user = useAuth() || null;
  const [mapParams, setMapParams] = useState<MapParams | null>(null);
  const [autodetectedCenter, setAutodetectedCenter] = useState<Loc | null>(
    null
  );

  const doAutolocate = useCallback(
    () =>
      detectLocation()
        .then((loc) => {
          console.debug('Autolocate:', loc);
          setAutodetectedCenter(loc);
        })
        .catch((err) => {
          console.log('Error autodetecting location:', err);
          // silently ignore for the moment
        }),
    [setAutodetectedCenter]
  );

  useEffect(() => {
    autolocate && doAutolocate();
  }, [doAutolocate]);

  const loadedObjects = useLoadObjects(
    mapParams?.bounds || null,
    user,
    filterOrigin,
    !!data
  );
  const objects = data || loadedObjects;

  const render: RenderObjectCallback = (props) => {
    const rend = renderObject || defaultObjectRender;
    const itemView = rend(props);
    if (!itemView) return null;
    if (itemView === true) return defaultObjectRender(props);
    return itemView;
  };

  const [intShowObjectId, setIntShowObjectId] = useState<null | string>(null);
  const showObjectId = extShowObjectId || intShowObjectId;

  const onModalClose = useCallback(() => {
    onObjectModalClose?.();
    setIntShowObjectId(null);
  }, [setIntShowObjectId, onObjectModalClose]);

  if (isDEV_ENV && mapParams && mapParams.bounds.maxLat === undefined) {
    return (
      <div style={{ color: 'red' }}>
        Make sure the container element has width and height. The map will try
        to fill the parent container, but if the container has no size, the map
        will collapse to 0 width / height.
      </div>
    );
  }

  return (
    <RenderAuthorProvider value={renderAuthor}>
      <Maps
        mapStyle={mapStyle}
        centerPin={centerPin}
        center={autodetectedCenter || center}
        zoom={zoom}
        defaultCenter={defaultCenter}
        defaultZoom={defaultZoom}
        hash={hash}
        showZoomControls={showZoomControls}
        onChange={(center, bounds, zoom) => {
          setMapParams({ center, bounds });
          setAutodetectedCenter(null);
          onChange?.(center, bounds, zoom);
        }}
      >
        {!!objects &&
          objects.map((it) => {
            const defaultOnClickHandler = () => {
              if (onClickObject && !onClickObject(it)) return;
              setIntShowObjectId(it.id);
            };

            return (
              <MapItem key={it.id} lat={it.loc.latitude} lng={it.loc.longitude}>
                {render({
                  item: it,
                  defaultOnClickHandler,
                  expanded: false,
                  currentUser: user,
                })}
              </MapItem>
            );
          })}
      </Maps>
      <CommunityDialog
        open={!!showObjectId}
        onClose={onModalClose}
        title="Around your community"
      >
        {!!showObjectId && (
          <ExpandedObjectView
            objectId={showObjectId}
            renderObject={renderObject}
          />
        )}
      </CommunityDialog>
      {profileWidget !== undefined ? profileWidget : <ProfileWidget />}
      {navigationWidget !== undefined ? (
        navigationWidget
      ) : (
        <NavigationWidget
          onChangePosition={(loc) => setAutodetectedCenter(loc)}
        />
      )}
    </RenderAuthorProvider>
  );
};

export const CommunityMap: React.FC<CommunityMapProps> = (props) => {
  return (
    <CommunityMapTheme>
      <AuthProvider>
        <CommunityMapImpl {...props} />
      </AuthProvider>
    </CommunityMapTheme>
  );
};

const ExpandedObjectView: React.FC<{
  objectId: string;
  renderObject?: RenderObjectCallback;
}> = ({ objectId, renderObject }) => {
  const user = useAuth() || null;

  const object = useLoadSingleObject(objectId, user);

  if (object === undefined)
    return <CircularProgress aria-label="Loading post" />;
  if (object === null) return <div>Object not found :(</div>;

  const render: RenderObjectCallback = (props) => {
    const rend = renderObject || defaultObjectRender;
    const itemView = rend(props);
    if (!itemView) return null;
    if (itemView === true) return defaultObjectRender(props);
    return itemView;
  };

  return (
    <>
      {render({
        item: object,
        expanded: true,
        currentUser: user,
      })}
    </>
  );
};

const defaultObjectRender: RenderObjectCallback = ({
  item,
  currentUser,
  expanded,
  defaultOnClickHandler,
}) => {
  let RealComponent: React.FC<ObjectItemComponentProps>;

  switch (item.type) {
    case 'place':
      RealComponent = Place;
      break;
    case 'story':
      RealComponent = Story;
      break;
    default:
      RealComponent = Chat;
  }
  const comp = (
    <RealComponent
      item={item}
      user={currentUser}
      onClick={defaultOnClickHandler}
      onComment={async (comment) => leaveComment(currentUser, item, comment)}
      onVote={async () => voteUp(currentUser, item)}
      onClose={async () => closeObject(currentUser, item)}
      expanded={expanded}
    />
  );
  return expanded ? comp : <PointingSegment>{comp}</PointingSegment>;
};
